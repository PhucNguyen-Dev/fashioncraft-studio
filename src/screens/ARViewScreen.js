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
  Alert,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

let Camera = null;
let Ionicons = null;
let MaterialCommunityIcons = null;
let FontAwesome5 = null;
let Feather = null;

if (Platform.OS !== 'web') {
  Camera = require('expo-camera').Camera;
  const VectorIcons = require('@expo/vector-icons');
  Ionicons = VectorIcons.Ionicons;
  MaterialCommunityIcons = VectorIcons.MaterialCommunityIcons;
  FontAwesome5 = VectorIcons.FontAwesome5;
  Feather = VectorIcons.Feather;
}

const { width, height } = Dimensions.get('window');

const ARViewScreen = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [cameraType, setCameraType] = useState(Camera.Constants.Type.back);
  const [isRecording, setIsRecording] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [selectedGarment, setSelectedGarment] = useState(null);
  const [arMode, setArMode] = useState('preview'); // preview, measure, tryon
  const [showGarmentSelector, setShowGarmentSelector] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  
  const cameraRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const garments = [
    { id: '1', name: 'T-Shirt', icon: 'tshirt-crew', color: '#6C63FF' },
    { id: '2', name: 'Dress', icon: 'human-female-dance', color: '#FF6B6B' },
    { id: '3', name: 'Jacket', icon: 'coat-rack', color: '#4ECDC4' },
    { id: '4', name: 'Pants', icon: 'human-male', color: '#FFD93D' },
    { id: '5', name: 'Accessories', icon: 'glasses', color: '#A8E6CF' },
  ];

  const arFeatures = [
    { id: 'preview', name: 'Preview', icon: 'eye' },
    { id: 'measure', name: 'Measure', icon: 'ruler' },
    { id: 'tryon', name: 'Try On', icon: 'human' },
    { id: 'color', name: 'Colors', icon: 'palette' },
    { id: 'fabric', name: 'Fabric', icon: 'texture' },
  ];

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();

    // Pulse animation for recording indicator
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const toggleCameraType = () => {
    setCameraType(
      cameraType === Camera.Constants.Type.back
        ? Camera.Constants.Type.front
        : Camera.Constants.Type.back
    );
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // Flash animation
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();

      const photo = await cameraRef.current.takePictureAsync();
      setCapturedImage(photo.uri);
      // Process AR overlay here
    }
  };

  const startRecording = async () => {
    if (cameraRef.current && !isRecording) {
      setIsRecording(true);
      const video = await cameraRef.current.recordAsync();
      // Process video
    }
  };

  const stopRecording = () => {
    if (cameraRef.current && isRecording) {
      cameraRef.current.stopRecording();
      setIsRecording(false);
    }
  };

  const selectGarment = (garment) => {
    setSelectedGarment(garment);
    setShowGarmentSelector(false);
    // Apply AR garment overlay
  };

  const renderAROverlay = () => {
    if (!selectedGarment) return null;

    return (
      <View style={styles.arOverlay}>
        {/* AR Garment Visualization */}
        <View style={styles.arGarment}>
          <MaterialCommunityIcons
            name={selectedGarment.icon}
            size={150}
            color={selectedGarment.color}
            style={{ opacity: 0.7 }}
          />
        </View>
        
        {/* AR Measurement Grid */}
        {arMode === 'measure' && (
          <View style={styles.measurementGrid}>
            <View style={styles.measurementLine} />
            <View style={[styles.measurementLine, { transform: [{ rotate: '90deg' }] }]} />
            <Text style={styles.measurementText}>Height: 175cm</Text>
            <Text style={[styles.measurementText, { top: 100 }]}>Width: 45cm</Text>
          </View>
        )}
      </View>
    );
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No access to camera</Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={() => Camera.requestCameraPermissionsAsync()}
        >
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.cameraContainer, { opacity: fadeAnim }]}>
        <Camera
          ref={cameraRef}
          style={styles.camera}
          type={cameraType}
          ratio="16:9"
        >
          {/* AR Overlay */}
          {renderAROverlay()}

          {/* Top Controls */}
          <View style={styles.topControls}>
            <TouchableOpacity
              style={styles.topButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            
            <View style={styles.arModeSelector}>
              {arFeatures.slice(0, 3).map((feature) => (
                <TouchableOpacity
                  key={feature.id}
                  style={[
                    styles.arModeButton,
                    arMode === feature.id && styles.activeArMode,
                  ]}
                  onPress={() => setArMode(feature.id)}
                >
                  <MaterialCommunityIcons
                    name={feature.icon}
                    size={20}
                    color={arMode === feature.id ? '#fff' : '#aaa'}
                  />
                  <Text
                    style={[
                      styles.arModeText,
                      arMode === feature.id && styles.activeArModeText,
                    ]}
                  >
                    {feature.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.topButton}
              onPress={toggleCameraType}
            >
              <Ionicons name="camera-reverse" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Center Focus */}
          <View style={styles.focusContainer}>
            <View style={styles.focusCorner} />
            <View style={[styles.focusCorner, styles.focusCornerTR]} />
            <View style={[styles.focusCorner, styles.focusCornerBL]} />
            <View style={[styles.focusCorner, styles.focusCornerBR]} />
            {arMode === 'measure' && (
              <Text style={styles.focusText}>Align with body</Text>
            )}
          </View>

          {/* Bottom Controls */}
          <View style={styles.bottomControls}>
            {/* Garment Selector */}
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => setShowGarmentSelector(true)}
            >
              <MaterialCommunityIcons name="hanger" size={24} color="#fff" />
            </TouchableOpacity>

            {/* Capture Button */}
            <TouchableOpacity
              style={styles.captureButton}
              onPress={takePicture}
              onLongPress={startRecording}
              onPressOut={stopRecording}
            >
              <LinearGradient
                colors={['#6C63FF', '#4ECDC4']}
                style={styles.captureButtonGradient}
              >
                {isRecording ? (
                  <Animated.View
                    style={[
                      styles.recordingIndicator,
                      { transform: [{ scale: pulseAnim }] },
                    ]}
                  />
                ) : (
                  <View style={styles.captureButtonInner} />
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Gallery Button */}
            <TouchableOpacity style={styles.controlButton}>
              <Ionicons name="images" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* AR Info Panel */}
          {selectedGarment && (
            <View style={styles.infoPanel}>
              <Text style={styles.infoPanelTitle}>{selectedGarment.name}</Text>
              <View style={styles.infoPanelStats}>
                <View style={styles.infoStat}>
                  <Text style={styles.infoStatLabel}>Size</Text>
                  <Text style={styles.infoStatValue}>M</Text>
                </View>
                <View style={styles.infoStat}>
                  <Text style={styles.infoStatLabel}>Fit</Text>
                  <Text style={styles.infoStatValue}>95%</Text>
                </View>
                <View style={styles.infoStat}>
                  <Text style={styles.infoStatLabel}>Style</Text>
                  <Text style={styles.infoStatValue}>Casual</Text>
                </View>
              </View>
            </View>
          )}

          {/* Recording Indicator */}
          {isRecording && (
            <View style={styles.recordingBadge}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>Recording</Text>
            </View>
          )}
        </Camera>
      </Animated.View>

      {/* Garment Selector Modal */}
      <Modal
        visible={showGarmentSelector}
        transparent
        animationType="slide"
        onRequestClose={() => setShowGarmentSelector(false)}
      >
        <BlurView intensity={100} style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Garment</Text>
            <View style={styles.garmentGrid}>
              {garments.map((garment) => (
                <TouchableOpacity
                  key={garment.id}
                  style={styles.garmentOption}
                  onPress={() => selectGarment(garment)}
                >
                  <LinearGradient
                    colors={[garment.color, garment.color + 'DD']}
                    style={styles.garmentGradient}
                  >
                    <MaterialCommunityIcons
                      name={garment.icon}
                      size={40}
                      color="#fff"
                    />
                    <Text style={styles.garmentName}>{garment.name}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowGarmentSelector(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1E',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginTop: height / 2,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    textAlign: 'center',
    marginTop: height / 2,
  },
  permissionButton: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    alignSelf: 'center',
    marginTop: 20,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  topButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arModeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 25,
    padding: 5,
  },
  arModeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  activeArMode: {
    backgroundColor: '#6C63FF',
  },
  arModeText: {
    color: '#aaa',
    fontSize: 12,
    marginLeft: 5,
  },
  activeArModeText: {
    color: '#fff',
  },
  focusContainer: {
    position: 'absolute',
    top: '30%',
    left: '20%',
    width: '60%',
    height: '40%',
  },
  focusCorner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#6C63FF',
  },
  focusCornerTR: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderRightWidth: 3,
  },
  focusCornerBL: {
    bottom: 0,
    left: 0,
    borderTopWidth: 0,
    borderBottomWidth: 3,
  },
  focusCornerBR: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  focusText: {
    position: 'absolute',
    bottom: -30,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#fff',
    fontSize: 14,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 50,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
  },
  captureButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  recordingIndicator: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FF6B6B',
  },
  arOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arGarment: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  measurementGrid: {
    position: 'absolute',
    width: 200,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  measurementLine: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: '#4ECDC4',
    opacity: 0.5,
  },
  measurementText: {
    position: 'absolute',
    color: '#4ECDC4',
    fontSize: 12,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  infoPanel: {
    position: 'absolute',
    top: 120,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 15,
    borderRadius: 15,
  },
  infoPanelTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  infoPanelStats: {
    flexDirection: 'row',
  },
  infoStat: {
    marginRight: 20,
  },
  infoStatLabel: {
    color: '#aaa',
    fontSize: 10,
  },
  infoStatValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  recordingBadge: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.9)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  recordingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    padding: 20,
    width: width * 0.9,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  garmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  garmentOption: {
    width: '30%',
    marginBottom: 15,
  },
  garmentGradient: {
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  garmentName: {
    color: '#fff',
    fontSize: 12,
    marginTop: 8,
  },
  modalCloseButton: {
    backgroundColor: '#2A2A3E',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  modalCloseText: {
    color: '#fff',
    fontSize: 16,
  },
});

export default ARViewScreen;
