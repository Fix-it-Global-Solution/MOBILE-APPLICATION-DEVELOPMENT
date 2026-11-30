import React from 'react';
import { StyleSheet } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  CommonActions,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  ActivityIndicator,
  BottomNavigation,
  Icon,
  Text,
  useTheme,
} from 'react-native-paper';
import { FixItLogo } from '../components/FixItLogo';
import { useAuth } from '../context/AuthContext';
import { useOcorrencias } from '../context/OcorrenciaContext';
import { useAppTheme } from '../context/ThemeContext';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { CreateOcorrenciaScreen } from '../screens/CreateOcorrenciaScreen';
import { MyOcorrenciasScreen } from '../screens/MyOcorrenciasScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { spacing } from '../styles/theme';
import { AuthStackParamList, MainTabParamList } from '../types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppTab = createBottomTabNavigator<MainTabParamList>();

export const AuthStackNavigator: React.FC = () => {
  const theme = useTheme();

  return (
    <AuthStack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
};

export const MainTabNavigator: React.FC = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, isGuest } = useAuth();
  const { ocorrencias, minhasOcorrencias } = useOcorrencias();
  const isGestor = user?.perfil === 'ROLE_GESTOR';
  const badgeCount = isGestor ? ocorrencias.length : minhasOcorrencias.length;

  return (
    <AppTab.Navigator
      initialRouteName={isGuest ? 'CreateOcorrencia' : 'Dashboard'}
      tabBar={({ navigation, state, descriptors, insets: tabInsets }) => {
        if (isGuest) {
          return null;
        }

        const bottomInset = Math.max(insets.bottom, tabInsets.bottom);

        return (
          <BottomNavigation.Bar
            navigationState={state}
            safeAreaInsets={{
              ...tabInsets,
              bottom: bottomInset,
            }}
            shifting={false}
            labeled
            activeColor={theme.colors.onSecondaryContainer}
            inactiveColor={theme.colors.onSurfaceVariant}
            activeIndicatorStyle={{
              backgroundColor: theme.colors.secondaryContainer,
            }}
            style={[
              styles.bottomNavigationBar,
              {
                backgroundColor: theme.colors.elevation.level2,
                borderTopColor: theme.colors.outlineVariant,
                paddingBottom: bottomInset > 0 ? spacing.xs : spacing.sm,
              },
            ]}
            onTabPress={({ route, preventDefault }) => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (event.defaultPrevented) {
                preventDefault();
              } else {
                navigation.dispatch({
                  ...CommonActions.navigate(route.name, route.params),
                  target: state.key,
                });
              }
            }}
            renderIcon={({ route, focused, color }) => {
              const { options } = descriptors[route.key];
              if (options.tabBarIcon) {
                return options.tabBarIcon({ focused, color, size: 22 });
              }
              return null;
            }}
            getLabelText={({ route }) => {
              const { options } = descriptors[route.key];
              if (typeof options.tabBarLabel === 'string') {
                return options.tabBarLabel;
              }
              if (typeof options.title === 'string') {
                return options.title;
              }
              return route.name;
            }}
            getBadge={({ route }) => {
              const { options } = descriptors[route.key];
              return options.tabBarBadge;
            }}
          />
        );
      }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: isGuest
          ? { display: 'none' }
          : {
              backgroundColor: theme.colors.elevation.level2,
              borderTopColor: theme.colors.outlineVariant,
              borderTopWidth: 1,
              height: 64 + insets.bottom,
              paddingBottom: Math.max(insets.bottom, spacing.sm),
              paddingTop: 6,
            },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName = 'map-outline';

          if (route.name === 'Dashboard') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'CreateOcorrencia') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'MyOcorrencias') {
            iconName = focused ? 'list-circle' : 'list-outline';
          } else if (route.name === 'About') {
            iconName = focused
              ? 'information-circle'
              : 'information-circle-outline';
          }

          return <Icon source={iconName} size={size} color={color} />;
        },
      })}
    >
      {!isGuest && (
        <AppTab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: 'Mapa & Painel' }}
        />
      )}
      <AppTab.Screen
        name="CreateOcorrencia"
        component={CreateOcorrenciaScreen}
        options={{ title: 'Nova Ocorrência' }}
      />
      {!isGuest && (
        <AppTab.Screen
          name="MyOcorrencias"
          component={MyOcorrenciasScreen}
          options={{
            title: isGestor ? 'Gestão de OS' : 'Meus Chamados',
            tabBarBadge: badgeCount > 0 ? badgeCount : undefined,
            tabBarBadgeStyle: {
              backgroundColor: isGestor
                ? theme.colors.secondary
                : theme.colors.primary,
              color: isGestor
                ? theme.colors.onSecondary
                : theme.colors.onPrimary,
              fontSize: 10,
              fontWeight: '800',
            },
          }}
        />
      )}
      {!isGuest && (
        <AppTab.Screen
          name="About"
          component={AboutScreen}
          options={{ title: 'Sobre o App' }}
        />
      )}
    </AppTab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const theme = useTheme();
  const { navigationTheme } = useAppTheme();
  const { user, isAuthenticated, isGuest, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaView
        style={[
          styles.splashContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <FixItLogo size="lg" showTagline />
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          style={{ marginTop: spacing.xxl }}
        />
        <Text
          variant="bodyMedium"
          style={[
            styles.loadingText,
            { color: theme.colors.onSurfaceVariant },
          ]}
        >
          Verificando sessão segura JWT...
        </Text>
      </SafeAreaView>
    );
  }

  const hasAccess = (user != null && isAuthenticated) || isGuest;

  return (
    <NavigationContainer theme={navigationTheme}>
      {hasAccess ? <MainTabNavigator /> : <AuthStackNavigator />}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontWeight: '600',
  },
  bottomNavigationBar: {
    borderTopWidth: 1,
  },
});
