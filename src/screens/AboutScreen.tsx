import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  Appbar,
  Avatar,
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  SegmentedButtons,
  Surface,
  Switch,
  Text,
  useTheme,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { FixItLogo } from '../components/FixItLogo';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { ThemeMode, useAppTheme } from '../context/ThemeContext';
import { radius, spacing } from '../styles/theme';

export const APP_VERSION = 'Versão 1.0.0';
export const COMMIT_HASH_REF = '9c13b49';

interface TeamMember {
  nome: string;
  rm: string;
  turma: string;
  funcao: string;
}

const EQUIPE_2TDSPF: TeamMember[] = [
  {
    nome: 'Gabriel Sbrana Campos',
    rm: '565849',
    turma: '2TDSPF',
    funcao: 'Mobile Architecture & React Native Lead',
  },
  {
    nome: 'Moisés Waidemann Molinillo',
    rm: '563719',
    turma: '2TDSPF',
    funcao: 'Backend Java Spring Boot & Security JWT',
  },
  {
    nome: 'Richard Freitas',
    rm: '566127',
    turma: '2TDSPF',
    funcao: 'Spring AI (Gemini) & Mensageria RabbitMQ',
  },
  {
    nome: 'Thiago Rodrigues da Mota',
    rm: '563650',
    turma: '2TDSPF',
    funcao: 'Cloud DevOps, QA & Database Persistence',
  },
];

export const AboutScreen: React.FC = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { themeMode, isDarkMode, toggleTheme, setThemeMode } = useAppTheme();
  const { user, signOut } = useAuth();
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const handleCopyHash = () => {
    setCopiedFeedback(true);
    setTimeout(() => setCopiedFeedback(false), 2000);
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <Appbar.Header
        mode="small"
        elevated
        statusBarHeight={0}
        style={{ backgroundColor: theme.colors.surface }}
      >
        <Appbar.Content
          title="Sobre & Configurações"
          subtitle={`Fix-It CitizenTech (${APP_VERSION})`}
        />
        <IconButton
          icon={isDarkMode ? 'sunny-outline' : 'moon-outline'}
          iconColor={theme.colors.primary}
          onPress={toggleTheme}
          accessibilityLabel="Alternar entre modo claro e escuro"
        />
        <IconButton
          icon="log-out-outline"
          iconColor={theme.colors.error}
          onPress={signOut}
          accessibilityLabel="Sair da Conta"
        />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Card
          mode="elevated"
          elevation={1}
          style={[styles.card, { backgroundColor: theme.colors.surface }]}
        >
          <Card.Content style={styles.heroContent}>
            <FixItLogo size="lg" showTagline />
            <Text
              variant="titleLarge"
              style={[styles.appTitle, { color: theme.colors.onSurface }]}
            >
              Fix-It • Zeladoria Urbana Sustentável
            </Text>
            <Chip
              compact
              mode="flat"
              style={{
                backgroundColor: theme.colors.primaryContainer,
                marginTop: spacing.xs,
              }}
              textStyle={{
                color: theme.colors.onPrimaryContainer,
                fontWeight: '700',
                fontSize: 11.5,
              }}
            >
              Global Solution FIAP • CitizenTech ({APP_VERSION})
            </Chip>
            <Text
              variant="bodyMedium"
              style={[
                styles.appDescription,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Plataforma CitizenTech de zeladoria urbana sustentável que conecta
              munícipes e gestão pública em tempo real. Utiliza geolocalização
              GPS, triagem inteligente por Visão Computacional (Spring AI +
              Google Gemini) e mensageria assíncrona (RabbitMQ) para priorizar e
              acelerar a manutenção da infraestrutura da cidade.
            </Text>
          </Card.Content>
        </Card>

        <Card
          mode="elevated"
          elevation={1}
          style={[styles.card, { backgroundColor: theme.colors.surface }]}
        >
          <Card.Content>
            <Surface style={styles.themeRow} elevation={0}>
              <Surface style={styles.sectionHeaderInline} elevation={0}>
                <Ionicons
                  name={isDarkMode ? 'moon-outline' : 'sunny-outline'}
                  size={20}
                  color={theme.colors.primary}
                />
                <Surface
                  style={{ flex: 1, backgroundColor: 'transparent' }}
                  elevation={0}
                >
                  <Text
                    variant="titleMedium"
                    style={{ color: theme.colors.onSurface, fontWeight: '700' }}
                  >
                    Aparência (Material Design 3)
                  </Text>
                  <Text
                    variant="bodySmall"
                    style={{ color: theme.colors.onSurfaceVariant }}
                  >
                    Tema atual: {isDarkMode ? 'Modo Escuro' : 'Modo Claro'}
                  </Text>
                </Surface>
              </Surface>
              <Switch
                value={isDarkMode}
                onValueChange={toggleTheme}
                color={theme.colors.primary}
              />
            </Surface>

            <SegmentedButtons
              value={themeMode}
              onValueChange={(val) => setThemeMode(val as ThemeMode)}
              style={{ marginTop: spacing.md }}
              buttons={[
                {
                  value: 'light',
                  label: 'Modo Claro',
                  icon: 'sunny-outline',
                },
                {
                  value: 'dark',
                  label: 'Modo Escuro',
                  icon: 'moon-outline',
                },
              ]}
            />
          </Card.Content>
        </Card>

        <Card
          mode="elevated"
          elevation={1}
          style={[styles.card, { backgroundColor: theme.colors.surface }]}
        >
          <Card.Content>
            <Surface style={styles.sectionHeader} elevation={0}>
              <Ionicons
                name="people-outline"
                size={20}
                color={theme.colors.secondary}
              />
              <Text
                variant="titleMedium"
                style={{ color: theme.colors.onSurface, fontWeight: '700' }}
              >
                Integrantes da Equipe • Turma 2TDSPF
              </Text>
            </Surface>

            {EQUIPE_2TDSPF.map((integrante, index) => (
              <React.Fragment key={integrante.rm}>
                {index > 0 && <Divider style={{ marginVertical: spacing.xs }} />}
                <Surface style={styles.memberRow} elevation={0}>
                  <Avatar.Text
                    size={42}
                    label={integrante.nome
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')}
                    color={theme.colors.onPrimaryContainer}
                    style={{ backgroundColor: theme.colors.primaryContainer }}
                  />

                  <Surface style={styles.memberInfo} elevation={0}>
                    <Text
                      variant="titleSmall"
                      style={{
                        color: theme.colors.onSurface,
                        fontWeight: '700',
                      }}
                    >
                      {integrante.nome}
                    </Text>
                    <Text
                      variant="labelSmall"
                      style={{
                        color: theme.colors.secondary,
                        marginTop: 2,
                      }}
                    >
                      {integrante.nome} | RM: {integrante.rm} |{' '}
                      {integrante.turma}
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={{
                        color: theme.colors.onSurfaceVariant,
                        marginTop: 2,
                      }}
                    >
                      {integrante.funcao}
                    </Text>
                  </Surface>

                  <Chip
                    compact
                    mode="outlined"
                    textStyle={{
                      color: theme.colors.secondary,
                      fontSize: 11,
                      fontWeight: '700',
                    }}
                  >
                    RM {integrante.rm}
                  </Chip>
                </Surface>
              </React.Fragment>
            ))}
          </Card.Content>
        </Card>

        <Card
          mode="elevated"
          elevation={1}
          style={[styles.card, { backgroundColor: theme.colors.surface }]}
        >
          <Card.Content>
            <Surface style={styles.sectionHeader} elevation={0}>
              <Ionicons
                name="layers-outline"
                size={20}
                color={theme.colors.primary}
              />
              <Text
                variant="titleMedium"
                style={{ color: theme.colors.onSurface, fontWeight: '700' }}
              >
                Ecossistema Tecnológico Integrado
              </Text>
            </Surface>

            <Surface style={styles.techPillsGrid} elevation={0}>
              {[
                'React Native + Expo',
                'React Native Paper (MD3)',
                'TypeScript Strict',
                'Axios + JWT RBAC',
                'Java Spring Boot 3',
                'Spring AI (Gemini 1.5)',
                'RabbitMQ Async Queue',
                'Oracle SQL + MongoDB',
                'Azure DevOps CI/CD',
              ].map((tech) => (
                <Chip
                  key={tech}
                  compact
                  mode="outlined"
                  style={{ backgroundColor: theme.colors.surfaceVariant }}
                  textStyle={{
                    color: theme.colors.onSurfaceVariant,
                    fontSize: 11.5,
                  }}
                >
                  {tech}
                </Chip>
              ))}
            </Surface>
          </Card.Content>
        </Card>

        <Card
          mode="elevated"
          elevation={1}
          style={[styles.card, { backgroundColor: theme.colors.surface }]}
        >
          <Card.Content>
            <Surface style={styles.userSessionRow} elevation={0}>
              <Avatar.Icon
                size={42}
                icon="person-circle-outline"
                color={theme.colors.onPrimaryContainer}
                style={{ backgroundColor: theme.colors.primaryContainer }}
              />
              <Surface
                style={{ flex: 1, backgroundColor: 'transparent' }}
                elevation={0}
              >
                <Text
                  variant="titleSmall"
                  style={{ color: theme.colors.onSurface, fontWeight: '700' }}
                >
                  Sessão Ativa: {user?.nome || 'Munícipe'}
                </Text>
                <Text
                  variant="bodySmall"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    marginTop: 2,
                  }}
                >
                  {user?.email} • {user?.perfil || 'ROLE_CIDADAO'}
                </Text>
              </Surface>
            </Surface>

            <PrimaryButton
              title="Sair"
              variant="danger"
              icon="log-out-outline"
              onPress={signOut}
              style={{ marginTop: spacing.md }}
            />
          </Card.Content>
        </Card>

        <Card
          mode="outlined"
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
        >
          <Card.Content style={styles.footerVersionRow}>
            <Surface
              style={{ flex: 1, backgroundColor: 'transparent' }}
              elevation={0}
            >
              <Text
                variant="titleSmall"
                style={{ color: theme.colors.onSurface, fontWeight: '700' }}
              >
                {APP_VERSION}
              </Text>
              <Text
                variant="labelMedium"
                style={{ color: theme.colors.primary, marginTop: 4 }}
              >
                Commit Hash de Referência: {COMMIT_HASH_REF}
              </Text>
            </Surface>

            <Button
              mode="contained-tonal"
              compact
              icon={copiedFeedback ? 'checkmark' : 'git-commit-outline'}
              onPress={handleCopyHash}
            >
              {copiedFeedback ? 'Copiado' : `#${COMMIT_HASH_REF}`}
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  card: {
    borderRadius: radius.lg,
    marginBottom: spacing.lg,
  },
  heroContent: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  appTitle: {
    textAlign: 'center',
    fontWeight: '700',
    marginTop: spacing.md,
  },
  appDescription: {
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 20,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: 'transparent',
  },
  sectionHeaderInline: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'transparent',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
    backgroundColor: 'transparent',
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.md,
    backgroundColor: 'transparent',
  },
  memberInfo: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  techPillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    backgroundColor: 'transparent',
  },
  userSessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    backgroundColor: 'transparent',
  },
  footerVersionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
