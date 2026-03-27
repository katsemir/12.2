'use strict';

// Simplified file-based JS rule for educational use.
// Generates WoT Thing Descriptions from a small predefined list of Items.

var File = Java.type('java.io.File');
var FileWriter = Java.type('java.io.FileWriter');
var StandardOpenOption = Java.type('java.nio.file.StandardOpenOption');
var Files = Java.type('java.nio.file.Files');
var Paths = Java.type('java.nio.file.Paths');

var BASE_URL = 'http://localhost:8080';
var OUT_DIR = '/etc/openhab/conf/html/wot/td';
var INDEX_FILE = '/etc/openhab/conf/html/wot/index.json';

var THINGS = [
  {
    itemName: 'TemperatureSensor',
    fileName: 'temperature.td.jsonld',
    type: ['Thing', 'sosa:Sensor'],
    location: 'LivingRoom',
    capabilities: ['temperature', 'read'],
    property: {
      name: 'state',
      dataType: 'number',
      readOnly: true
    }
  },
  {
    itemName: 'SmartLamp',
    fileName: 'lamp.td.jsonld',
    type: ['Thing', 'sosa:Actuator'],
    location: 'LivingRoom',
    capabilities: ['light', 'read', 'write', 'toggle'],
    property: {
      name: 'state',
      dataType: 'string',
      readOnly: false
    },
    action: {
      name: 'toggle'
    }
  }
];

function ensureDir(path) {
  var dir = new File(path);
  if (!dir.exists()) {
    dir.mkdirs();
  }
}

function writeJson(filePath, obj) {
  ensureDir(new File(filePath).getParent());
  var json = JSON.stringify(obj, null, 2);
  Files.write(
    Paths.get(filePath),
    java.lang.String(json).getBytes('UTF-8'),
    StandardOpenOption.CREATE,
    StandardOpenOption.TRUNCATE_EXISTING,
    StandardOpenOption.WRITE
  );
}

function buildPropertyTD(thing) {
  return {
    title: thing.itemName + ' state',
    type: thing.property.dataType,
    readOnly: thing.property.readOnly,
    forms: [
      {
        href: BASE_URL + '/rest/items/' + thing.itemName + '/state',
        contentType: 'text/plain',
        'htv:methodName': 'GET'
      }
    ]
  };
}

function buildActionTD(thing) {
  if (!thing.action) return undefined;

  return {
    title: 'Toggle ' + thing.itemName,
    forms: [
      {
        href: BASE_URL + '/rest/items/' + thing.itemName,
        contentType: 'text/plain',
        'htv:methodName': 'POST'
      }
    ],
    input: {
      type: 'string',
      enum: ['ON', 'OFF']
    }
  };
}

function buildTD(thing) {
  var td = {
    '@context': [
      'https://www.w3.org/2022/wot/td/v1.1',
      BASE_URL + '/static/wot/context/wot-context.jsonld'
    ],
    id: 'urn:openhab:thing:' + thing.itemName,
    title: thing.itemName,
    '@type': thing.type,
    description: 'Auto-generated WoT Thing Description for ' + thing.itemName,
    securityDefinitions: {
      nosec_sc: {
        scheme: 'nosec'
      }
    },
    security: ['nosec_sc'],
    properties: {
      state: buildPropertyTD(thing)
    },
    links: [
      {
        rel: 'directory',
        href: BASE_URL + '/static/wot/index.json',
        type: 'application/json'
      }
    ]
  };

  var actionTd = buildActionTD(thing);
  if (actionTd) {
    td.actions = {
      toggle: actionTd
    };
  }

  return td;
}

function buildDirectory(things) {
  var entries = things.map(function (thing) {
    return {
      title: thing.itemName,
      type: thing.type,
      location: thing.location,
      capabilities: thing.capabilities,
      td: '/static/wot/td/' + thing.fileName
    };
  });

  return {
    directory: 'openHAB TD Directory',
    generatedAt: new Date().toISOString(),
    things: entries,
    links: [
      {
        rel: 'self',
        href: '/static/wot/index.json'
      }
    ]
  };
}

function generateAll() {
  ensureDir(OUT_DIR);

  THINGS.forEach(function (thing) {
    writeJson(OUT_DIR + '/' + thing.fileName, buildTD(thing));
  });

  writeJson(INDEX_FILE, buildDirectory(THINGS));

  console.info('WoT TD files generated successfully.');
}

// Run immediately when rule/script is executed.
generateAll();
