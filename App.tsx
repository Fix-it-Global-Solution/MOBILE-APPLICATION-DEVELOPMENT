import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AuthProvider } from './src/context/AuthContext';
import { OcorrenciaProvider } from './src/context/OcorrenciaContext';
import { ThemeProvider, useAppTheme } from './src/context/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';

const ThemedRoot: React.FC = () => {
  const { paperTheme, isDarkMode } = useAppTheme();

  return (
    <PaperProvider
      theme={paperTheme}
      settings={{
        icon: ({ name, color, size }) => {
          if (typeof name === 'string' && name in Ionicons.glyphMap) {
            return (
              <Ionicons
                name={name as keyof typeof Ionicons.glyphMap}
                color={color}
                size={size}
              />
            );
          }
          if (
            typeof name === 'string' &&
            name in MaterialCommunityIcons.glyphMap
          ) {
            return (
              <MaterialCommunityIcons
                name={name as keyof typeof MaterialCommunityIcons.glyphMap}
                color={color}
                size={size}
              />
            );
          }
          return (
            <MaterialCommunityIcons
              name="help-circle-outline"
              color={color}
              size={size}
            />
          );
        },
      }}
    >
      <AuthProvider>
        <OcorrenciaProvider>
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
          <AppNavigator />
        </OcorrenciaProvider>
      </AuthProvider>
    </PaperProvider>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedRoot />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
