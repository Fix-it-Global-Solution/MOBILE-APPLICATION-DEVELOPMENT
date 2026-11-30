import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  Appbar,
  Button,
  Card,
  Chip,
  Divider,
  HelperText,
  Icon,
  IconButton,
  Modal,
  Portal,
  Surface,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FixItLogo } from '../components/FixItLogo';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/ThemeContext';
import { radius, spacing } from '../styles/theme';
import { AuthStackParamList } from '../types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Aplica máscara de telefone brasileiro:
 * (XX) XXXX-XXXX ou (XX) XXXXX-XXXX
 */
export function formatBrazilianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isDarkMode, toggleTheme } = useAppTheme();
  const {
    signIn,
    startGuestSession,
    lastGuestProtocol,
    dismissGuestProtocolNotice,
  } = useAuth();

  const [email, setEmail] = useState('cidadao@fixit.com');
  const [senha, setSenha] = useState('123456');
  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [senhaError, setSenhaError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Estado do Modal de Identificação Rápida (Abrir Chamado sem Login)
  const [guestModalVisible, setGuestModalVisible] = useState(false);
  const [guestNome, setGuestNome] = useState('');
  const [guestTelefone, setGuestTelefone] = useState('');
  const [guestNomeError, setGuestNomeError] = useState('');
  const [guestTelefoneError, setGuestTelefoneError] = useState('');

  const validateForm = (): boolean => {
    let isValid = true;
    setEmailError('');
    setSenhaError('');
    setErrorMessage('');

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setEmailError('O campo de e-mail é obrigatório.');
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError(
        'Informe um endereço de e-mail válido (ex: cidadao@fixit.com).'
      );
      isValid = false;
    }

    if (!senha.trim()) {
      setSenhaError('O campo de senha é obrigatório.');
      isValid = false;
    } else if (senha.length < 6) {
      setSenhaError('A senha deve possuir no mínimo 6 caracteres.');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await signIn(email.trim(), senha);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'Não foi possível autenticar. Verifique suas credenciais.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (tipo: 'CIDADAO' | 'GESTOR') => {
    if (loading) return;
    setEmailError('');
    setSenhaError('');
    setErrorMessage('');

    if (tipo === 'CIDADAO') {
      setEmail('cidadao@fixit.com');
      setSenha('123456');
    } else {
      setEmail('gestor@fixit.com');
      setSenha('123456');
    }
  };

  const handleOpenGuestModal = () => {
    setGuestNomeError('');
    setGuestTelefoneError('');
    setGuestModalVisible(true);
  };

  const handleContinueAsGuest = () => {
    let valid = true;
    setGuestNomeError('');
    setGuestTelefoneError('');

    const trimmedNome = guestNome.trim();
    const digitsOnly = guestTelefone.replace(/\D/g, '');

    if (!trimmedNome) {
      setGuestNomeError('Informe seu nome completo.');
      valid = false;
    } else if (trimmedNome.length < 3) {
      setGuestNomeError('O nome deve possuir no mínimo 3 caracteres.');
      valid = false;
    }

    if (!digitsOnly) {
      setGuestTelefoneError('Informe seu telefone ou WhatsApp.');
      valid = false;
    } else if (digitsOnly.length < 10) {
      setGuestTelefoneError(
        'Informe um telefone válido com DDD: (XX) XXXXX-XXXX.'
      );
      valid = false;
    }

    if (!valid) {
      return;
    }

    setGuestModalVisible(false);
    startGuestSession(trimmedNome, guestTelefone.trim());
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.screen, { backgroundColor: theme.colors.background }]}
    >
      <Appbar.Header
        mode="small"
        statusBarHeight={0}
        style={{ backgroundColor: theme.colors.background }}
      >
        <Appbar.Content title="Fix-It" subtitle="Zeladoria Urbana" />
        <IconButton
          icon={isDarkMode ? 'sunny-outline' : 'moon-outline'}
          iconColor={theme.colors.primary}
          onPress={toggleTheme}
          accessibilityLabel="Alternar tema claro ou escuro"
        />
      </Appbar.Header>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, spacing.md) + spacing.xl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Surface style={styles.headerSection} elevation={0}>
            <FixItLogo size="lg" showTagline />
            <Text
              variant="headlineSmall"
              style={[styles.title, { color: theme.colors.onBackground }]}
            >
              Zeladoria Urbana Colaborativa
            </Text>
            <Text
              variant="bodyMedium"
              style={[
                styles.subtitle,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Reporte problemas na sua rua, acione a triagem inteligente por IA
              e acompanhe as ordens de serviço municipais em tempo real.
            </Text>
          </Surface>

          {!!lastGuestProtocol && (
            <Card
              mode="contained"
              style={[
                styles.protocolNoticeCard,
                { backgroundColor: theme.colors.primaryContainer },
              ]}
            >
              <Card.Content style={styles.protocolNoticeContent}>
                <Icon
                  source="checkmark-circle-outline"
                  size={22}
                  color={theme.colors.onPrimaryContainer}
                />
                <Surface
                  style={{ flex: 1, backgroundColor: 'transparent' }}
                  elevation={0}
                >
                  <Text
                    variant="titleSmall"
                    style={{
                      color: theme.colors.onPrimaryContainer,
                      fontWeight: '700',
                    }}
                  >
                    Chamado Rápido Registrado!
                  </Text>
                  <Text
                    variant="bodySmall"
                    style={{ color: theme.colors.onPrimaryContainer }}
                  >
                    Protocolo #{lastGuestProtocol} encaminhado para triagem IA.
                  </Text>
                </Surface>
                <IconButton
                  icon="close"
                  size={18}
                  iconColor={theme.colors.onPrimaryContainer}
                  onPress={dismissGuestProtocolNotice}
                />
              </Card.Content>
            </Card>
          )}

          <Card
            mode="elevated"
            elevation={1}
            style={[styles.formCard, { backgroundColor: theme.colors.surface }]}
          >
            <Card.Content>
              <Surface style={styles.cardHeaderRow} elevation={0}>
                <Text
                  variant="titleMedium"
                  style={{ color: theme.colors.onSurface, fontWeight: '700' }}
                >
                  Acesso do Munícipe
                </Text>
                <Chip
                  compact
                  mode="flat"
                  icon="shield-checkmark-outline"
                  style={{ backgroundColor: theme.colors.primaryContainer }}
                  textStyle={{
                    color: theme.colors.onPrimaryContainer,
                    fontSize: 11,
                    fontWeight: '700',
                  }}
                >
                  JWT Auth
                </Chip>
              </Surface>

              {!!errorMessage && (
                <Surface
                  elevation={0}
                  style={[
                    styles.errorBanner,
                    { backgroundColor: theme.colors.errorContainer },
                  ]}
                >
                  <Icon
                    source="warning-outline"
                    size={18}
                    color={theme.colors.onErrorContainer}
                  />
                  <Text
                    variant="bodySmall"
                    style={[
                      styles.errorBannerText,
                      { color: theme.colors.onErrorContainer },
                    ]}
                  >
                    {errorMessage}
                  </Text>
                </Surface>
              )}

              <CustomInput
                label="E-mail"
                placeholder="cidadao@fixit.com"
                icon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError('');
                  if (errorMessage) setErrorMessage('');
                }}
                error={emailError}
              />

              <CustomInput
                label="Senha"
                placeholder="Digite sua senha"
                icon="lock-closed-outline"
                isPassword
                editable={!loading}
                value={senha}
                onChangeText={(text) => {
                  setSenha(text);
                  if (senhaError) setSenhaError('');
                  if (errorMessage) setErrorMessage('');
                }}
                error={senhaError}
              />

              <PrimaryButton
                title="Entrar"
                icon="log-in-outline"
                loading={loading}
                disabled={loading}
                onPress={handleLogin}
                style={{ marginTop: spacing.xs }}
              />

              {/* Divisor com texto "ou" e botão de Acesso Rápido sem Login */}
              <Surface style={styles.orDividerRow} elevation={0}>
                <Divider style={styles.orDividerLine} />
                <Text
                  variant="labelMedium"
                  style={[
                    styles.orDividerText,
                    { color: theme.colors.onSurfaceVariant },
                  ]}
                >
                  ou
                </Text>
                <Divider style={styles.orDividerLine} />
              </Surface>

              <Button
                mode="contained-tonal"
                icon="alert-circle-outline"
                disabled={loading}
                onPress={handleOpenGuestModal}
                style={styles.guestButton}
                contentStyle={styles.guestButtonContent}
                labelStyle={styles.guestButtonLabel}
              >
                Abrir Chamado sem Login
              </Button>

              <Divider style={styles.demoDivider} />

              <Surface style={styles.demoSection} elevation={0}>
                <Text
                  variant="labelMedium"
                  style={[
                    styles.demoLabel,
                    { color: theme.colors.onSurfaceVariant },
                  ]}
                >
                  Atalho de Demonstração (DataSeeder Oficial):
                </Text>
                <Surface style={styles.demoRow} elevation={0}>
                  <Chip
                    mode="outlined"
                    icon="person-outline"
                    disabled={loading}
                    onPress={() => fillDemoCredentials('CIDADAO')}
                    style={styles.demoChip}
                  >
                    Cidadão Demo
                  </Chip>

                  <Chip
                    mode="outlined"
                    icon="briefcase-outline"
                    disabled={loading}
                    onPress={() => fillDemoCredentials('GESTOR')}
                    style={styles.demoChip}
                  >
                    Gestor Demo
                  </Chip>
                </Surface>
              </Surface>
            </Card.Content>
          </Card>

          <Surface style={styles.footerRow} elevation={0}>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Ainda não tem conta?
            </Text>
            <Button
              mode="text"
              compact
              disabled={loading}
              onPress={() => navigation.navigate('Register')}
            >
              Cadastre-se
            </Button>
          </Surface>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal de Identificação Rápida (Modo Convidado / Sem Login) */}
      <Portal>
        <Modal
          visible={guestModalVisible}
          onDismiss={() => setGuestModalVisible(false)}
          contentContainerStyle={[
            styles.modalContainer,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Surface style={styles.modalHeaderRow} elevation={0}>
            <Surface style={styles.modalTitleGroup} elevation={0}>
              <Chip
                compact
                mode="flat"
                icon="flash-outline"
                style={{
                  alignSelf: 'flex-start',
                  backgroundColor: theme.colors.secondaryContainer,
                  marginBottom: spacing.xs,
                }}
                textStyle={{
                  color: theme.colors.onSecondaryContainer,
                  fontSize: 10.5,
                  fontWeight: '700',
                }}
              >
                ACESSO RÁPIDO • CIDADÃO
              </Chip>
              <Text
                variant="titleLarge"
                style={{ color: theme.colors.onSurface, fontWeight: '700' }}
              >
                Abrir Chamado sem Login
              </Text>
            </Surface>
            <IconButton
              icon="close"
              onPress={() => setGuestModalVisible(false)}
            />
          </Surface>

          <Text
            variant="bodyMedium"
            style={{
              color: theme.colors.onSurfaceVariant,
              marginBottom: spacing.md,
            }}
          >
            Identifique-se rapidamente com seu nome e telefone para registrar
            uma ocorrência urbana sem precisar criar uma senha.
          </Text>

          <Surface style={styles.guestFieldWrapper} elevation={0}>
            <TextInput
              mode="outlined"
              label="Nome Completo"
              placeholder="Ex.: Maria Aparecida Santos"
              value={guestNome}
              onChangeText={(text) => {
                setGuestNome(text);
                if (guestNomeError) setGuestNomeError('');
              }}
              error={!!guestNomeError}
              autoCapitalize="words"
              style={{ backgroundColor: theme.colors.surface }}
              left={<TextInput.Icon icon="person-outline" />}
            />
            {!!guestNomeError && (
              <HelperText type="error" visible style={styles.helperText}>
                {guestNomeError}
              </HelperText>
            )}
          </Surface>

          <Surface style={styles.guestFieldWrapper} elevation={0}>
            <TextInput
              mode="outlined"
              label="Telefone / WhatsApp"
              placeholder="(11) 99999-9999"
              keyboardType="phone-pad"
              maxLength={15}
              value={guestTelefone}
              onChangeText={(text) => {
                setGuestTelefone(formatBrazilianPhone(text));
                if (guestTelefoneError) setGuestTelefoneError('');
              }}
              error={!!guestTelefoneError}
              style={{ backgroundColor: theme.colors.surface }}
              left={<TextInput.Icon icon="call-outline" />}
            />
            <HelperText
              type={guestTelefoneError ? 'error' : 'info'}
              visible
              style={styles.helperText}
            >
              {guestTelefoneError ||
                'Formato: (DDD) XXXXX-XXXX • Usado para notificações da OS.'}
            </HelperText>
          </Surface>

          <Button
            mode="contained"
            icon="arrow-forward"
            onPress={handleContinueAsGuest}
            style={styles.guestContinueBtn}
            contentStyle={styles.guestButtonContent}
            labelStyle={styles.guestButtonLabel}
          >
            Continuar para o Chamado
          </Button>

          <Button
            mode="text"
            onPress={() => setGuestModalVisible(false)}
            style={{ marginTop: spacing.xs }}
          >
            Cancelar
          </Button>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  title: {
    textAlign: 'center',
    fontWeight: '700',
    marginTop: spacing.md,
  },
  subtitle: {
    textAlign: 'center',
    marginTop: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
  },
  protocolNoticeCard: {
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  protocolNoticeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  formCard: {
    borderRadius: radius.lg,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorBannerText: {
    flex: 1,
    fontWeight: '600',
  },
  orDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.md,
    backgroundColor: 'transparent',
  },
  orDividerLine: {
    flex: 1,
  },
  orDividerText: {
    marginHorizontal: spacing.md,
    fontWeight: '600',
  },
  guestButton: {
    borderRadius: radius.md,
  },
  guestButtonContent: {
    minHeight: 48,
  },
  guestButtonLabel: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  demoDivider: {
    marginVertical: spacing.lg,
  },
  demoSection: {
    backgroundColor: 'transparent',
  },
  demoLabel: {
    marginBottom: spacing.sm,
  },
  demoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    backgroundColor: 'transparent',
  },
  demoChip: {
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    backgroundColor: 'transparent',
  },
  modalContainer: {
    marginHorizontal: spacing.xl,
    padding: spacing.xl,
    borderRadius: radius.xl,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    backgroundColor: 'transparent',
  },
  modalTitleGroup: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  guestFieldWrapper: {
    marginBottom: spacing.sm,
    backgroundColor: 'transparent',
  },
  helperText: {
    paddingHorizontal: spacing.xs,
  },
  guestContinueBtn: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
  },
});
