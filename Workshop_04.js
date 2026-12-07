/*
WORKSHOP 4: ALLEN CORAL ATLAS

Aim:
Compare the mapped area of coral/algae habitat within
800 metres of ten research stations.

Data:
Allen Coral Atlas reef habitat v2.0.
*/

// GLOBAL VARIABLES
var distance = 800; // buffer radius in metres

// MAP SETTINGS
Map.setOptions('SATELLITE');
Map.setCenter(151.91400746, -23.44100605, 15);

// RESEARCH STATION LOCATIONS

// 1. Heron Island
var HeronIsland = ee.Feature(
  ee.Geometry.Point([151.91400746, -23.44100605]),
  {Station: 'Heron Island'}
);

// 2. Hamilton Island
var HamiltonIsland = ee.Feature(
  ee.Geometry.Point([148.95757924, -20.34639327]),
  {Station: 'Hamilton Island'}
);

// 3. Lizard Island
var LizardIsland = ee.Feature(
  ee.Geometry.Point([145.44647541, -14.66767257]),
  {Station: 'Lizard Island'}
);

// 4. Daydream Island
var DaydreamIsland = ee.Feature(
  ee.Geometry.Point([148.81555647, -20.25161732]),
  {Station: 'Daydream Island'}
);

// 5. Orpheus Island
var OrpheusIsland = ee.Feature(
  ee.Geometry.Point([146.49992691, -18.63411616]),
  {Station: 'Orpheus Island'}
);

// 6. One Tree Island
var OneTreeIsland = ee.Feature(
  ee.Geometry.Point([152.09187, -23.50816]),
  {Station: 'One Tree Island'}
);

// 7. Gump Research Station, Moorea
var GumpStation = ee.Feature(
  ee.Geometry.Point([-149.82722, -17.49361]),
  {Station: 'Gump Research Station'}
);

// 8. Smithsonian Bocas del Toro, Panama
var BocasDelToro = ee.Feature(
  ee.Geometry.Point([-82.25800, 9.35100]),
  {Station: 'Bocas del Toro'}
);

// 9. Discovery Bay Marine Laboratory, Jamaica
var DiscoveryBay = ee.Feature(
  ee.Geometry.Point([-77.41735, 18.46583]),
  {Station: 'Discovery Bay Marine Laboratory'}
);

// 10. Palau International Coral Reef Center
var PalauCenter = ee.Feature(
  ee.Geometry.Point([134.46656, 7.33872]),
  {Station: 'Palau International Coral Reef Center'}
);

// Combine all ten stations into one FeatureCollection.
var field_stations = ee.FeatureCollection([
  HeronIsland,
  HamiltonIsland,
  LizardIsland,
  DaydreamIsland,
  OrpheusIsland,
  OneTreeIsland,
  GumpStation,
  BocasDelToro,
  DiscoveryBay,
  PalauCenter
]);

print('Research stations', field_stations);
print('Number of stations', field_stations.size());

// DISPLAY STATION POINTS
Map.addLayer(
  field_stations.style({
    color: 'FFFF00',
    pointSize: 5,
    pointShape: 'circle',
    width: 1
  }),
  {},
  'Research stations'
);

// IMPORT ALLEN CORAL ATLAS

var aca = ee.Image('ACA/reef_habitat/v2_0');

print('Allen Coral Atlas', aca);
print('Band names', aca.bandNames());

// Select the benthic habitat band.
var benthic = aca.select('benthic');

// Add habitat classes to the map.
// false means the layer starts switched off.
Map.addLayer(
  benthic.selfMask(),
  {},
  'ACA benthic habitats',
  false
);

// SELECT CORAL/ALGAE HABITAT

// Create a binary image:
// 1 = coral/algae
// 0 = other mapped classes
var coralBinary = benthic.eq(15);

// Hide pixels with a value of zero.
var coral = coralBinary.selfMask();

Map.addLayer(
  coral,
  {min: 1, max: 1, palette: ['FF6161']},
  'Coral/algae habitat'
);

// TEST BUFFER AROUND ONE STATION

var firstStation = ee.Feature(field_stations.first());

var buffered = firstStation.buffer(distance);

print('Test buffer', buffered);

Map.addLayer(
  ee.FeatureCollection([buffered]).style({
    color: 'FFFF00',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'Test buffer: Heron Island',
  false
);

// BUFFER ALL TEN STATIONS

var bufferer = function(feature) {
  return feature.buffer(distance);
};

var bufferedStations = field_stations.map(bufferer);

print('Buffered stations', bufferedStations);
print('Number of buffers', bufferedStations.size());

// Display outlines with transparent interiors.
Map.addLayer(
  bufferedStations.style({
    color: '00FFFF',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'All 800 m buffers'
);

// CALCULATE CORAL/ALGAE PIXEL AREA

var coralPixelArea = coral
  .multiply(ee.Image.pixelArea())
  .rename('coral_area_m2');

// Sum pixel areas inside each station buffer.
var coral_area = coralPixelArea.reduceRegions({
  collection: bufferedStations,
  reducer: ee.Reducer.sum(),
  scale: 5,
  crs: benthic.projection()
});

print('Area calculations', coral_area);

// CREATE CLEAR OUTPUT COLUMNS

var results = coral_area.map(function(feature) {
  var area = feature.get('sum');

  return feature.set({
    coral_algae_m2: area,
    coral_algae_km2: ee.Algorithms.If(
      ee.Algorithms.IsEqual(area, null),
      null,
      ee.Number(area).divide(1000000)
    )
  });
});

print('Results with area units', results);

// RANK STATIONS BY CORAL/ALGAE AREA

var rankedResults = results
  .filter(ee.Filter.notNull(['coral_algae_m2']))
  .sort('coral_algae_m2', false);

print('Ranked stations: largest first', rankedResults);
print('Highest-ranked station', rankedResults.first());

// EXPORT RESULTS TO GOOGLE DRIVE

Export.table.toDrive({
  collection: results,
  description: 'Workshop4_Coral_Area',
  fileNamePrefix: 'research_station_coral_area',
  fileFormat: 'CSV',
  selectors: [
    'Station',
    'coral_algae_m2',
    'coral_algae_km2'
  ]
});