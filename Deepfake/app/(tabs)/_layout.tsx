import { Tabs } from 'expo-router';
import { Sparkles, Shield, Moon, Sun } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import colors from '@/constants/colors';

export default function TabLayout() {
  const { isDark, toggleTheme } = useTheme();
  const theme = isDark ? colors.dark : colors.light;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.tabIconSelected,
        tabBarInactiveTintColor: theme.tabIconDefault,
        tabBarStyle: {
          backgroundColor: theme.cardBackground,
          borderTopColor: theme.border,
          borderTopWidth: 1,
        },
        headerStyle: {
          backgroundColor: theme.cardBackground,
        },
        headerTintColor: theme.text,
        headerShadowVisible: false,
        headerRight: () => (
          <TouchableOpacity
            onPress={toggleTheme}
            style={{ marginRight: 16, padding: 8 }}
          >
            {isDark ? (
              <Sun size={22} color={theme.text} strokeWidth={2} />
            ) : (
              <Moon size={22} color={theme.text} strokeWidth={2} />
            )}
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Generate',
          tabBarIcon: ({ color }) => <Sparkles size={24} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="detect"
        options={{
          title: 'Detect',
          tabBarIcon: ({ color }) => <Shield size={24} color={color} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}
