import React from 'react';

export enum LightMode {
  OFF = 'OFF',
  WARM = 'WARM',
  COOL = 'COOL',
  MULTI = 'MULTI'
}

export enum TreeState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface AppState {
  lightMode: LightMode;
  rotationSpeed: number;
  showSnow: boolean;
  treeState: TreeState;
}

// Support for React Three Fiber elements
declare global {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      group: any;
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      coneGeometry: any;
      meshStandardMaterial: any;
      cylinderGeometry: any;
      instancedMesh: any;
      sphereGeometry: any;
      primitive: any;
      octahedronGeometry: any;
      pointLight: any;
      ambientLight: any;
      spotLight: any;
      color: any;
      shaderMaterial: any;
      icosahedronGeometry: any;
      dodecahedronGeometry: any;
      // Allow any other Three.js elements
      [elemName: string]: any;
    }
  }
}

// Augment 'react' module for newer React versions where JSX is under React namespace
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      group: any;
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      coneGeometry: any;
      meshStandardMaterial: any;
      cylinderGeometry: any;
      instancedMesh: any;
      sphereGeometry: any;
      primitive: any;
      octahedronGeometry: any;
      pointLight: any;
      ambientLight: any;
      spotLight: any;
      color: any;
      shaderMaterial: any;
      icosahedronGeometry: any;
      dodecahedronGeometry: any;
      // Allow any other Three.js elements
      [elemName: string]: any;
    }
  }
}