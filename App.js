import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Animated, StatusBar, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

// Import Screens
import HomeScreen from './src/screens/HomeScreen';
import DesignStudioScreen from './src/screens/DesignStudioScreen';
import TemplateLibraryScreen from './src/screens/TemplateLibraryScreen';
import MeasurementsScreen from './src/screens/MeasurementsScreen';
import AIAssistantScreen from './src/screens/AIAssistantScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import Design3DScreen from './src/screens/Design3DScreen';
import TrendExplorerScreen from './src/screens/TrendExplorerScreen';
import CollaborationScreen from './src/screens/CollaborationScreen';
import ARViewScreen from './src/screens/ARViewScreen';

// Import Services
import { AuthProvider } from './src/services/authService';
import { ThemeProvider } from './src/services/themeService';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Custom theme with modern colors
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#6C63FF',
    accent: '#FF6B6B',
    background: '#0F0F1E',
    surface: '#1A1A2E',
    text: '#FFFFFF',
  },
  dark: true,
};

// Animated Tab Bar Icon Component
const AnimatedTabIcon = ({ name, color, focused, IconComponent }) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (focused) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1.2,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [focused]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }, { rotate: spin }],
      }}
    >
      <IconComponent name={name} size={24} color={color} />
    </Animated.View>
  );
};

// Main Tab Navigator
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color }) => {
          let iconName;
          let IconComponent = Ionicons;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Studio':
              iconName = 'brush';
              IconComponent = MaterialCommunityIcons;
              break;
            case 'Templates':
              iconName = 'layers';
              break;
            case '3D View':
              iconName = 'cube';
              IconComponent = MaterialCommunityIcons;
              break;
            case 'AI Assistant':
              iconName = 'robot';
              IconComponent = MaterialCommunityIcons;
              break;
          }

          return (
            <AnimatedTabIcon
              name={iconName}
              color={color}
              focused={focused}
              IconComponent={IconComponent}
            />
          );
        },
        tabBarActiveTintColor: '#6C63FF',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          backgroundColor: '#1A1A2E',
          borderTopWidth: 0,
          elevation: 20,
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: '#1A1A2E',
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 20,
        },
        headerBackground: () => (
          <LinearGradient
            colors={['#1A1A2E', '#0F0F1E']}
            style={{ flex: 1 }}
          />
        ),
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ 
          title: 'FashionCraft Studio',
          headerTitleAlign: 'center'
        }}
      />
      <Tab.Screen 
        name="Studio" 
        component={DesignStudioScreen}
        options={{ 
          title: 'Design Studio',
          headerTitleAlign: 'center'
        }}
      />
      <Tab.Screen 
        name="Templates" 
        component={TemplateLibraryScreen}
        options={{ 
          title: 'Template Library',
          headerTitleAlign: 'center'
        }}
      />
      <Tab.Screen 
        name="3D View" 
        component={Design3DScreen}
        options={{ 
          title: '3D Designer',
          headerTitleAlign: 'center'
        }}
      />
      <Tab.Screen 
        name="AI Assistant" 
        component={AIAssistantScreen}
        options={{ 
          title: 'AI Fashion Assistant',
          headerTitleAlign: 'center'
        }}
      />
    </Tab.Navigator>
  );
}

// Root Stack Navigator
function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyleInterpolator: ({ current, layouts }) => {
          return {
            cardStyle: {
              transform: [
                {
                  translateX: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.width, 0],
                  }),
                },
                {
                  scale: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
                {
                  rotateY: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['45deg', '0deg'],
                  }),
                },
              ],
              opacity: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5, 1],
              }),
            },
          };
        },
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Measurements" component={MeasurementsScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="TrendExplorer" component={TrendExplorerScreen} />
      <Stack.Screen name="Collaboration" component={CollaborationScreen} />
      <Stack.Screen name="ARView" component={ARViewScreen} />
    </Stack.Navigator>
  );
}

// Splash Screen Component
const SplashScreen = ({ onFinish }) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.5)).current;
  const rotateAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        })
      ),
    ]).start();

    setTimeout(onFinish, 3000);
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <LinearGradient
      colors={['#1A1A2E', '#0F0F1E', '#16213E']}
      style={styles.splashContainer}
    >
      <Animated.View
        style={[
          styles.splashContent,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }, { rotate: spin }],
          },
        ]}
      >
        <MaterialCommunityIcons name="hanger" size={100} color="#6C63FF" />
      </Animated.View>
      <Animated.Text
        style={[
          styles.splashTitle,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        FashionCraft Studio
      </Animated.Text>
      <Animated.Text
        style={[
          styles.splashSubtitle,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        Design Your Dreams
      </Animated.Text>
    </LinearGradient>
  );
};

// Main App Component
export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <ThemeProvider>
          <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
          {isLoading ? (
            <SplashScreen onFinish={() => setIsLoading(false)} />
          ) : (
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          )}
        </ThemeProvider>
      </AuthProvider>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashContent: {
    marginBottom: 30,
  },
  splashTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  splashSubtitle: {
    fontSize: 16,
    color: '#888',
    fontStyle: 'italic',
  },
});
