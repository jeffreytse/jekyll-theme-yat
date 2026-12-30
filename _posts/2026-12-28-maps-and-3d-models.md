---
layout: post
title: Maps and 3D models
subtitle: GeoJSON, TopoJSON and STL, drawn right in the page
author: Jeffrey Tse
categories: spaceship
tags: [spaceship, map, 3d]
---

As on GitHub, a `geojson` or `topojson` code block becomes an interactive map,
and an `stl` block a 3D model you can turn around. The data stays in your
post, and the map libraries are loaded only on pages that need them. Part of
[[A tour of Jekyll Spaceship|the Spaceship tour]].

## A map from GeoJSON

A walk along the Seine in Paris, with a few places to stop. Click a marker to
see its name:

~~~text
```geojson
{
  "type": "FeatureCollection",
  "features": [
    { "type": "Feature",
      "properties": { "name": "Louvre Museum" },
      "geometry": { "type": "Point", "coordinates": [2.3376, 48.8606] } },
    ...
  ]
}
```
~~~

```geojson
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "name": "Walk along the Seine", "length": "about 4 km" },
      "geometry": {
        "type": "LineString",
        "coordinates": [
          [2.3376, 48.8606], [2.3320, 48.8590], [2.3265, 48.8610],
          [2.3150, 48.8630], [2.3010, 48.8620], [2.2945, 48.8584]
        ]
      }
    },
    {
      "type": "Feature",
      "properties": { "name": "Louvre Museum" },
      "geometry": { "type": "Point", "coordinates": [2.3376, 48.8606] }
    },
    {
      "type": "Feature",
      "properties": { "name": "Musée d'Orsay" },
      "geometry": { "type": "Point", "coordinates": [2.3265, 48.8600] }
    },
    {
      "type": "Feature",
      "properties": { "name": "Eiffel Tower" },
      "geometry": { "type": "Point", "coordinates": [2.2945, 48.8584] }
    }
  ]
}
```

## A map from TopoJSON

TopoJSON stores shared borders once, so it is smaller. Two neighbouring
areas:

```topojson
{
  "type": "Topology",
  "arcs": [
    [[0, 0], [0, 1]],
    [[0, 1], [1, 1], [1, 0], [0, 0]],
    [[0, 0], [-1, 0], [-1, 1], [0, 1]]
  ],
  "transform": { "scale": [0.02, 0.02], "translate": [-0.12, 51.49] },
  "objects": {
    "areas": {
      "type": "GeometryCollection",
      "geometries": [
        { "type": "Polygon", "properties": { "name": "East" }, "arcs": [[0, 1]] },
        { "type": "Polygon", "properties": { "name": "West" }, "arcs": [[2, -1]] }
      ]
    }
  }
}
```

## A 3D model from STL

An ASCII STL file, here a small pyramid. Drag to turn it, scroll to zoom:

```stl
solid pyramid
  facet normal 0 -0.707 0.707
    outer loop
      vertex -1 -1 0
      vertex 1 -1 0
      vertex 0 0 1.4
    endloop
  endfacet
  facet normal 0.707 0 0.707
    outer loop
      vertex 1 -1 0
      vertex 1 1 0
      vertex 0 0 1.4
    endloop
  endfacet
  facet normal 0 0.707 0.707
    outer loop
      vertex 1 1 0
      vertex -1 1 0
      vertex 0 0 1.4
    endloop
  endfacet
  facet normal -0.707 0 0.707
    outer loop
      vertex -1 1 0
      vertex -1 -1 0
      vertex 0 0 1.4
    endloop
  endfacet
  facet normal 0 0 -1
    outer loop
      vertex -1 -1 0
      vertex -1 1 0
      vertex 1 1 0
    endloop
  endfacet
  facet normal 0 0 -1
    outer loop
      vertex -1 -1 0
      vertex 1 1 0
      vertex 1 -1 0
    endloop
  endfacet
endsolid pyramid
```

> [!NOTE]
> Maps use OpenStreetMap's tiles, which are meant for light use. For a busy
> site, set `geo-processor.tiles` to a tile service of your own.

Next: [[Search as you type]].
