import React, { useState } from 'react';
import {
  Alert,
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
  IconButton,
  SegmentedButtons,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { FixItLogo } from '../components/FixItLogo';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { useAppTheme } from '../context/ThemeContext';
import { radius, spacing } from '../styles/theme';
import { AuthStackParamList, PerfilUsuario } from '../types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { isDarkMode, toggleTheme } = useAppTheme();
  const { signUp } = useAuth();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [perfil, setPerfil] = useState<PerfilUsuario>('ROLE_CIDADAO');
  const [loading, setLoading] = useState(false);

  const [nomeError, setNomeError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [senhaError, setSenhaError] = useState('');
  const [confirmarSenhaError, setConfirmarSenhaError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const validateForm = (): boolean => {
    let isValid = true;
    setNomeError('');
    setEmailError('');
    setSenhaError('');
    setConfirmarSenhaError('');
    setErrorMessage('');

    const trimmedNome = nome.trim();
    const trimmedEmail = email.trim();

    if (!trimmedNome) {
      setNomeError('O nome completo é obrigatório.');
      isValid = false;
    } else if (trimmedNome.length < 3) {
      setNomeError('Informe seu nome completo (mínimo de 3 caracteres).');
      isValid = false;
    }

    if (!trimmedEmail) {
      setEmailError('O e-mail é obrigatório.');
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Informe um endereço de e-mail válido.');
      isValid = false;
    }

    if (!senha) {
      setSenhaError('A senha é obrigatória.');
      isValid = false;
    } else if (senha.length < 6) {
      setSenhaError('A senha deve ter no mínimo 6 caracteres.');
      isValid = false;
    }

    if (!confirmarSenha) {
      setConfirmarSenhaError('Confirme sua senha.');
      isValid = false;
    } else if (senha !== confirmarSenha) {
      setConfirmarSenhaError('As senhas informadas não coincidem.');
      isValid = false;
    }

    return isValid;
  };

  const handleRegister = async () => {
    setSuccessMessage('');
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      setSuccessMessage('Cadastro realizado com sucesso! Autenticando...');
      if (Platform.OS !== 'web') {
        Alert.alert(
          'Conta Criada com Sucesso!',
          'Bem-vindo ao Fix-It! Você será redirecionado automaticamente.'
        );
      }
      await signUp(nome.trim(), email.trim(), senha, perfil);
    } catch (err: any) {
      setSuccessMessage('');
      setErrorMessage(
        err?.message || 'Erro ao realizar o cadastro. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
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
        <Appbar.BackAction
          disabled={loading}
          onPress={() => navigation.goBack()}
        />
        <Appbar.Content title="Criar Conta" />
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
          <Surface style={styles.titleBlock} elevation={0}>
            <Surface style={styles.titleRow} elevation={0}>
              <Surface style={{ flex: 1, backgroundColor: 'transparent' }} elevation={0}>
                <Text
                  variant="headlineSmall"
                  style={{ color: theme.colors.onBackground, fontWeight: '700' }}
                >
                  Cadastro de Munícipe
                </Text>
                <Text
                  variant="bodyMedium"
                  style={{
                    color: theme.colors.onSurfaceVariant,
                    marginTop: spacing.xs,
                  }}
                >
                  Crie sua conta gratuita para registrar chamados geolocalizados e
                  acompanhar a resolução pela prefeitura.
                </Text>
              </Surface>
              <FixItLogo size="sm" showTagline={false} />
            </Surface>
          </Surface>

          <Card
            mode="elevated"
            elevation={1}
            style={[styles.formCard, { backgroundColor: theme.colors.surface }]}
          >
            <Card.Content>
              {!!errorMessage && (
                <Surface
                  elevation={0}
                  style={[
                    styles.feedbackBanner,
                    { backgroundColor: theme.colors.errorContainer },
                  ]}
                >
                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color={theme.colors.onErrorContainer}
                  />
                  <Text
                    variant="bodySmall"
                    style={[
                      styles.feedbackText,
                      { color: theme.colors.onErrorContainer },
                    ]}
                  >
                    {errorMessage}
                  </Text>
                </Surface>
              )}

              {!!successMessage && (
                <Surface
                  elevation={0}
                  style={[
                    styles.feedbackBanner,
                    { backgroundColor: theme.colors.primaryContainer },
                  ]}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color={theme.colors.onPrimaryContainer}
                  />
                  <Text
                    variant="bodySmall"
                    style={[
                      styles.feedbackText,
                      { color: theme.colors.onPrimaryContainer },
                    ]}
                  >
                    {successMessage}
                  </Text>
                </Surface>
              )}

              <CustomInput
                label="Nome Completo"
                placeholder="Ex.: Gabriel Sbrana Campos"
                icon="person-outline"
                editable={!loading}
                value={nome}
                onChangeText={(text) => {
                  setNome(text);
                  if (nomeError) setNomeError('');
                }}
                error={nomeError}
              />

              <CustomInput
                label="E-mail"
                placeholder="seu.email@fixit.com"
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

              <Text
                variant="labelLarge"
                style={[
                  styles.sectionLabel,
                  { color: theme.colors.onSurface },
                ]}
              >
                Perfil de Acesso (RBAC)
              </Text>
              <SegmentedButtons
                value={perfil}
                onValueChange={(val) => setPerfil(val as PerfilUsuario)}
                style={styles.segmentedRole}
                buttons={[
                  {
                    value: 'ROLE_CIDADAO',
                    label: 'Cidadão (Padrão)',
                    icon: 'people-outline',
                    disabled: loading,
                  },
                  {
                    value: 'ROLE_GESTOR',
                    label: 'Gestor Público',
                    icon: 'construct-outline',
                    disabled: loading,
                  },
                ]}
              />

              <CustomInput
                label="Senha"
                placeholder="Mínimo de 6 caracteres"
                icon="lock-closed-outline"
                isPassword
                editable={!loading}
                value={senha}
                onChangeText={(text) => {
                  setSenha(text);
                  if (senhaError) setSenhaError('');
                }}
                error={senhaError}
              />

              <CustomInput
                label="Confirmar Senha"
                placeholder="Repita a senha escolhida"
                icon="shield-checkmark-outline"
                isPassword
                editable={!loading}
                value={confirmarSenha}
                onChangeText={(text) => {
                  setConfirmarSenha(text);
                  if (confirmarSenhaError) setConfirmarSenhaError('');
                }}
                error={confirmarSenhaError}
              />

              <PrimaryButton
                title="Criar Conta"
                icon="checkmark-circle-outline"
                loading={loading}
                disabled={loading}
                onPress={handleRegister}
              />
            </Card.Content>
          </Card>

          <Surface style={styles.footerRow} elevation={0}>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Já possui cadastro no Fix-It?
            </Text>
            <Button
              mode="text"
              compact
              disabled={loading}
              onPress={() => navigation.navigate('Login')}
            >
              Fazer Login
            </Button>
          </Surface>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  titleBlock: {
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'transparent',
  },
  formCard: {
    borderRadius: radius.lg,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  feedbackText: {
    flex: 1,
    fontWeight: '600',
  },
  sectionLabel: {
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  segmentedRole: {
    marginBottom: spacing.lg,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
});
