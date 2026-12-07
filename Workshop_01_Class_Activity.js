// One elevation image.
var elevation = ee.Image('CGIAR/SRTM90_V4');

// Extract one feature from simplified country boundaries.
var countries = ee.FeatureCollection(
  'FAO/GAUL_SIMPLIFIED_500m/2015/level0'
);

var australia = ee.Feature(
  countries
    .filter(ee.Filter.eq('ADM0_NAME', 'Australia'))
    .first()
).simplify(1000);

// Display elevation.
Map.addLayer(
  elevation,
  {
    min: 0,
    max: 2000,
    palette: ['006837', 'ffffbf', 'a6611a', 'ffffff']
  },
  'Elevation'
);

// Display the single feature as a red outline.
var outline = ee.FeatureCollection([australia]).style({
  color: 'FF0000',
  fillColor: '00000000',
  width: 2
});

Map.addLayer(outline, {}, 'Boundary');

// Centre the map without processing the full boundary.
Map.setCenter(134, -27, 4);

print('Single image:', elevation);
print('Single feature:', australia);