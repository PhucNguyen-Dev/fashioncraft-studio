import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ScrollView,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import * as THREE from 'three';
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
  Feather,
} from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// 3D Control Button Component
const Control3DButton = ({ icon, label, isActive, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <Animated.View
        style={[
          styles.controlButton,
          isActive && styles.activeControlButton,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        {icon}
        <Text style={[styles.controlLabel, isActive && styles.activeControlLabel]}>
          {label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

// Material Option Component
const MaterialOption = ({ material, isSelected, onSelect }) => {
  return (
    <TouchableOpacity
      style={[styles.materialOption, isSelected && styles.selectedMaterial]}
      onPress={() => onSelect(material)}
    >
      <LinearGradient
        colors={material.colors}
        style={styles.materialGradient}
      >
        <MaterialCommunityIcons name={material.icon} size={30} color="#fff" />
      </LinearGradient>
      <Text style={styles.materialName}>{material.name}</Text>
    </TouchableOpacity>
  );
};

const Design3DScreen = ({ navigation }) => {
  const [viewMode, setViewMode] = useState('rotate');
  const [selectedGarment, setSelectedGarment] = useState('shirt');
  const [selectedMaterial, setSelectedMaterial] = useState('cotton');
  const [selectedColor, setSelectedColor] = useState('#6C63FF');
  const [showMaterialPanel, setShowMaterialPanel] = useState(false);
  const [showColorPanel, setShowColorPanel] = useState(false);
  const [lightingMode, setLightingMode] = useState('studio');
  const [modelRotation, setModelRotation] = useState({ x: 0, y: 0, z: 0 });
  const [zoom, setZoom] = useState(1);
  
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const meshRef = useRef(null);

  const garmentTypes = [
    { id: 'shirt', name: 'Shirt', icon: 'tshirt-crew' },
    { id: 'dress', name: 'Dress', icon: 'human-female-dance' },
    { id: 'pants', name: 'Pants', icon: 'human-male' },
    { id: 'jacket', name: 'Jacket', icon: 'coat-rack' },
    { id: 'skirt', name: 'Skirt', icon: 'skirt' },
    { id: 'suit', name: 'Suit', icon: 'tie' },
  ];

  const materials = [
    { id: 'cotton', name: 'Cotton', icon: 'texture', colors: ['#F5F5F5', '#E0E0E0'] },
    { id: 'silk', name: 'Silk', icon: 'shimmer', colors: ['#FFE4E1', '#FFC0CB'] },
    { id: 'denim', name: 'Denim', icon: 'texture-box', colors: ['#4169E1', '#191970'] },
    { id: 'leather', name: 'Leather', icon: 'cow', colors: ['#8B4513', '#654321'] },
    { id: 'wool', name: 'Wool', icon: 'sheep', colors: ['#D3D3D3', '#A9A9A9'] },
    { id: 'linen', name: 'Linen', icon: 'leaf', colors: ['#FAF0E6', '#F5DEB3'] },
  ];

  const colors = [
    '#6C63FF', '#FF6B6B', '#4ECDC4', '#FFD93D',
    '#A8E6CF', '#C7CEEA', '#FF8B94', '#FFD3B6',
    '#000000', '#FFFFFF', '#808080', '#8B4513',
  ];

  const lightingModes = [
    { id: 'studio', name: 'Studio', icon: 'lightbulb' },
    { id: 'outdoor', name: 'Outdoor', icon: 'weather-sunny' },
    { id: 'evening', name: 'Evening', icon: 'weather-night' },
    { id: 'spotlight', name: 'Spotlight', icon: 'spotlight-beam' },
  ];

  useEffect(() => {
    // Auto-rotate animation
    Animated.loop(
      Animated.timing(rotationAnim, {
        toValue: 1,
        duration: 10000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const onContextCreate = async (gl) => {
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
    
    // Create renderer
    const renderer = new Renderer({ gl });
    renderer.setSize(width, height);
    renderer.setClearColor(0x0F0F1E);
    rendererRef.current = renderer;

    // Create scene
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0F0F1E, 1, 100);
    sceneRef.current = scene;

    // Create camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 0.5);
    scene.add(directionalLight);

    // Create 3D garment (simplified shirt model)
    const geometry = new THREE.BoxGeometry(2, 2.5, 0.5);
    const material = new THREE.MeshPhongMaterial({
      color: new THREE.Color(selectedColor),
      shininess: 100,
    });
    const mesh = new THREE.Mesh(geometry, material);
    meshRef.current = mesh;
    scene.add(mesh);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      if (meshRef.current && viewMode === 'rotate') {
        meshRef.current.rotation.y += 0.01;
      }
      
      renderer.render(scene, camera);
      gl.endFrameEXP();
    };
    animate();
  };

  const handleZoomIn = () => {
    setZoom(Math.min(zoom + 0.1, 2));
  };

  const handleZoomOut = () => {
    setZoom(Math.max(zoom - 0.1, 0.5));
  };

  const handleRotate = (axis, value) => {
    setModelRotation({
      ...modelRotation,
      [axis]: modelRotation[axis] + value,
    });
  };

  const handleMaterialChange = (material) => {
    setSelectedMaterial(material.id);
    setShowMaterialPanel(false);
    // Update 3D model material
    if (meshRef.current) {
      // Apply material properties to mesh
    }
  };

  const handleColorChange = (color) => {
    setSelectedColor(color);
    setShowColorPanel(false);
    // Update 3D model color
    if (meshRef.current) {
      meshRef.current.material.color = new THREE.Color(color);
    }
  };

  const handleExport = () => {
    // Export 3D model logic
  };

  return (
    <View style={styles.container}>
      {/* 3D Viewport */}
      <View style={styles.viewport}>
        <GLView
          style={styles.glView}
          onContextCreate={onContextCreate}
        />
        
        {/* Viewport Controls */}
        <View style={styles.viewportControls}>
          <TouchableOpacity style={styles.viewportButton} onPress={handleZoomIn}>
            <Ionicons name="add-circle" size={30} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.viewportButton} onPress={handleZoomOut}>
            <Ionicons name="remove-circle" size={30} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.viewportButton}>
            <Ionicons name="camera" size={30} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Rotation Controls */}
        <View style={styles.rotationControls}>
          <TouchableOpacity
            style={styles.rotationButton}
            onPress={() => handleRotate('y', -0.1)}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rotationButton}
            onPress={() => handleRotate('x', -0.1)}
          >
            <Ionicons name="arrow-up" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rotationButton}
            onPress={() => handleRotate('x', 0.1)}
          >
            <Ionicons name="arrow-down" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.rotationButton}
            onPress={() => handleRotate('y', 0.1)}
          >
            <Ionicons name="arrow-forward" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Garment Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.garmentSelector}
      >
        {garmentTypes.map((garment) => (
          <TouchableOpacity
            key={garment.id}
            style={[
              styles.garmentOption,
              selectedGarment === garment.id && styles.selectedGarmentOption,
            ]}
            onPress={() => setSelectedGarment(garment.id)}
          >
            <MaterialCommunityIcons
              name={garment.icon}
              size={30}
              color={selectedGarment === garment.id ? '#fff' : '#888'}
            />
            <Text
              style={[
                styles.garmentLabel,
                selectedGarment === garment.id && styles.selectedGarmentLabel,
              ]}
            >
              {garment.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Control Panel */}
      <View style={styles.controlPanel}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Control3DButton
            icon={<MaterialCommunityIcons name="palette" size={24} color="#fff" />}
            label="Color"
            isActive={showColorPanel}
            onPress={() => setShowColorPanel(!showColorPanel)}
          />
          <Control3DButton
            icon={<MaterialCommunityIcons name="texture" size={24} color="#fff" />}
            label="Material"
            isActive={showMaterialPanel}
            onPress={() => setShowMaterialPanel(!showMaterialPanel)}
          />
          <Control3DButton
            icon={<MaterialCommunityIcons name="lightbulb" size={24} color="#fff" />}
            label="Lighting"
            isActive={false}
            onPress={() => {}}
          />
          <Control3DButton
            icon={<MaterialCommunityIcons name="ruler" size={24} color="#fff" />}
            label="Measure"
            isActive={false}
            onPress={() => {}}
          />
          <Control3DButton
            icon={<MaterialCommunityIcons name="animation" size={24} color="#fff" />}
            label="Animate"
            isActive={viewMode === 'rotate'}
            onPress={() => setViewMode(viewMode === 'rotate' ? 'static' : 'rotate')}
          />
        </ScrollView>
      </View>

      {/* Material Panel */}
      {showMaterialPanel && (
        <View style={styles.materialPanel}>
          <Text style={styles.panelTitle}>Choose Material</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {materials.map((material) => (
              <MaterialOption
                key={material.id}
                material={material}
                isSelected={selectedMaterial === material.id}
                onSelect={handleMaterialChange}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Color Panel */}
      {showColorPanel && (
        <View style={styles.colorPanel}>
          <Text style={styles.panelTitle}>Choose Color</Text>
          <View style={styles.colorGrid}>
            {colors.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorOption,
                  { backgroundColor: color },
                  selectedColor === color && styles.selectedColorOption,
                ]}
                onPress={() => handleColorChange(color)}
              >
                {selectedColor === color && (
                  <Ionicons name="checkmark" size={20} color="#fff" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton}>
          <LinearGradient
            colors={['#6C63FF', '#4ECDC4']}
            style={styles.actionButtonGradient}
          >
            <Feather name="save" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Save</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleExport}>
          <LinearGradient
            colors={['#FF6B6B', '#FF5757']}
            style={styles.actionButtonGradient}
          >
            <Feather name="download" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Export</Text>
          </LinearGradient>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <LinearGradient
            colors={['#4ECDC4', '#3EBDB4']}
            style={styles.actionButtonGradient}
          >
            <Feather name="share-2" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Share</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  viewport: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    margin: 10,
    borderRadius: 20,
    overflow: 'hidden',
  },
  glView: {
    flex: 1,
  },
  viewportControls: {
    position: 'absolute',
    right: 20,
    top: 20,
  },
  viewportButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 20,
    marginBottom: 10,
  },
  rotationControls: {
    position: 'absolute',
    bottom: 20,
    left: '50%',
    marginLeft: -80,
    width: 160,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rotationButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 20,
  },
  garmentSelector: {
    maxHeight: 100,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  garmentOption: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#1A1A2E',
    borderRadius: 15,
    marginRight: 10,
  },
  selectedGarmentOption: {
    backgroundColor: '#6C63FF',
  },
  garmentLabel: {
    color: '#888',
    fontSize: 12,
    marginTop: 5,
  },
  selectedGarmentLabel: {
    color: '#fff',
  },
  controlPanel: {
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  controlButton: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#1A1A2E',
    borderRadius: 15,
    marginRight: 10,
  },
  activeControlButton: {
    backgroundColor: '#6C63FF',
  },
  controlLabel: {
    color: '#888',
    fontSize: 12,
    marginTop: 5,
  },
  activeControlLabel: {
    color: '#fff',
  },
  materialPanel: {
    backgroundColor: '#1A1A2E',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  colorPanel: {
    backgroundColor: '#1A1A2E',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  panelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  materialOption: {
    alignItems: 'center',
    marginRight: 15,
  },
  selectedMaterial: {
    transform: [{ scale: 1.1 }],
  },
  materialGradient: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  materialName: {
    color: '#fff',
    fontSize: 12,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    margin: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedColorOption: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  actionButtonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 20,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 5,
  },
});

export default Design3DScreen;
