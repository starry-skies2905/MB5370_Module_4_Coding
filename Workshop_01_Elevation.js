Map.setOptions('SATELLITE')

var snazzy = require("users/aazuspan/snazzy:styles");
snazzy.addStyle("https://snazzymaps.com/style/48750/blank-map", "Blank");

Map.setCenter(174.0638, -39.298, 11);

// Import SRTM data
var dataset = ee.Image("CGIAR/SRTM90_V4")
print (dataset) // Look at the data properties

Map.addLayer(dataset)

Map.addLayer(dataset, {min: 0, max: 2500}, 'custom visualization');

Map.addLayer(image, {min: 0, max: 2500, palette: ['blue', 'green', 'red']},'custom palette');

// Set up visualisation parameters
var elevationVis = {
  min: 0,
  max: 2500,
  palette: ['0000ff', '00ffff', 'ffff00', 'ff0000', 'ffffff']
};

// Add the data layer to the map
Map.addLayer(dataset, elevationVis, 'Elevation');

// Add the protected planet data
var protected_areas = ee.FeatureCollection("WCMC/WDPA/current/polygons")

Map.addLayer(protected_areas)

Map.addLayer(protected_areas, {color: 'darkgreen'}, 'Protected Areas')