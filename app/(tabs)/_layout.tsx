import { Tabs } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { View, Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.cream },
        headerTintColor: Colors.charcoal,
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: Colors.charcoal,
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          paddingTop: 6,
          paddingBottom: 6,
          height: 60,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        },
        tabBarActiveTintColor: Colors.amber,
        tabBarInactiveTintColor: Colors.muted,
        tabBarLabelStyle: {
          fontWeight: '700',
          fontSize: 11,
          letterSpacing: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 18, color }}>{focused ? '🔥' : '🏠'}</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="foods"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="recipes"
        options={{
          title: 'Recipes',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 18, color }}>{focused ? '🍳' : '📖'}</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="pantry"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: 'Log',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 18, color }}>{focused ? '💫' : '📋'}</Text>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
