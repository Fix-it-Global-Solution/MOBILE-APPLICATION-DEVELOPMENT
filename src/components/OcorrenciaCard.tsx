import React from 'react';
import { Image, StyleSheet } from 'react-native';
import {
  Avatar,
  Button,
  Card,
  Chip,
  Divider,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import {
  CATEGORIAS_META,
  CRITICIDADE_META,
  STATUS_META,
} from '../services/mockData';
import {
  getCriticidadeColors,
  getStatusColors,
  radius,
  spacing,
} from '../styles/theme';
import { Ocorrencia } from '../types';

interface OcorrenciaCardProps {
  ocorrencia: Ocorrencia;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}

export const OcorrenciaCard: React.FC<OcorrenciaCardProps> = ({
  ocorrencia,
  onPress,
  onEdit,
  onDelete,
  showActions = false,
}) => {
  const theme = useTheme();
  const criticidadePalette = getCriticidadeColors(theme, ocorrencia.criticidade);
  const statusPalette = getStatusColors(theme, ocorrencia.status);
  const categoriaMeta = CATEGORIAS_META[ocorrencia.categoria];
  const statusMeta = STATUS_META[ocorrencia.status];
  const criticidadeMeta = CRITICIDADE_META[ocorrencia.criticidade];

  const formattedDate = new Date(ocorrencia.dataAbertura).toLocaleDateString(
    'pt-BR',
    {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  return (
    <Card
      mode="elevated"
      elevation={1}
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.colors.surface }]}
    >
      <Card.Content style={styles.content}>
        <Surface style={styles.headerRow} elevation={0}>
          <Chip
            compact
            mode="flat"
            style={{ backgroundColor: criticidadePalette.container }}
            textStyle={[
              styles.chipText,
              { color: criticidadePalette.onContainer },
            ]}
          >
            {criticidadeMeta.label.toUpperCase()}
          </Chip>

          <Chip
            compact
            mode="flat"
            icon={statusMeta.icon}
            style={{ backgroundColor: statusPalette.container }}
            textStyle={[styles.chipText, { color: statusPalette.onContainer }]}
          >
            {statusMeta.label}
          </Chip>

          {ocorrencia.protocoloOs && (
            <Text
              variant="labelSmall"
              style={[
                styles.protocolText,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              #{ocorrencia.protocoloOs}
            </Text>
          )}
        </Surface>

        <Surface style={styles.titleRow} elevation={0}>
          <Avatar.Icon
            size={40}
            icon={categoriaMeta.icon}
            color={theme.colors.onPrimaryContainer}
            style={{ backgroundColor: theme.colors.primaryContainer }}
          />
          <Surface style={styles.titleTextWrap} elevation={0}>
            <Text
              variant="titleMedium"
              numberOfLines={2}
              style={{ color: theme.colors.onSurface, fontWeight: '700' }}
            >
              {ocorrencia.titulo}
            </Text>
            <Text
              variant="bodySmall"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              {ocorrencia.categoria === 'OUTROS' &&
              ocorrencia.categoriaCustomizada
                ? `Outros: ${ocorrencia.categoriaCustomizada}`
                : categoriaMeta.label}
            </Text>
          </Surface>
          {ocorrencia.fotoUrl && (
            <Image
              source={{ uri: ocorrencia.fotoUrl }}
              style={[
                styles.thumbnail,
                { backgroundColor: theme.colors.surfaceVariant },
              ]}
            />
          )}
        </Surface>

        <Text
          variant="bodyMedium"
          numberOfLines={2}
          style={[
            styles.description,
            { color: theme.colors.onSurfaceVariant },
          ]}
        >
          {ocorrencia.descricao}
        </Text>

        <Surface style={styles.metaRow} elevation={0}>
          <Surface style={styles.locationRow} elevation={0}>
            <Ionicons
              name="location-outline"
              size={14}
              color={theme.colors.secondary}
            />
            <Text
              variant="bodySmall"
              numberOfLines={1}
              style={[
                styles.locationText,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              {ocorrencia.enderecoReferencia}
            </Text>
          </Surface>
          <Text
            variant="labelSmall"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            {formattedDate}
          </Text>
        </Surface>

        <Surface style={styles.authorRow} elevation={0}>
          <Ionicons
            name="person-circle-outline"
            size={14}
            color={theme.colors.onSurfaceVariant}
          />
          <Text
            variant="labelSmall"
            numberOfLines={1}
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            Solicitante: {ocorrencia.autorNome}
          </Text>
        </Surface>

        {ocorrencia.parecerIa && (
          <Surface
            elevation={0}
            style={[
              styles.aiBox,
              {
                backgroundColor: theme.colors.surfaceVariant,
              },
            ]}
          >
            <Ionicons
              name="sparkles-outline"
              size={15}
              color={theme.colors.primary}
              style={{ marginTop: 2 }}
            />
            <Text
              variant="bodySmall"
              numberOfLines={2}
              style={[
                styles.aiText,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              {ocorrencia.parecerIa}
            </Text>
          </Surface>
        )}

        {showActions && (
          <>
            <Divider style={styles.actionsDivider} />
            <Surface style={styles.actionsRow} elevation={0}>
              <Button
                mode="contained-tonal"
                compact
                icon="eye-outline"
                onPress={onPress}
                style={styles.actionBtn}
              >
                Detalhes
              </Button>

              {onEdit && (
                <Button
                  mode="outlined"
                  compact
                  icon="create-outline"
                  onPress={onEdit}
                  style={styles.actionBtn}
                >
                  Editar
                </Button>
              )}

              {onDelete && ocorrencia.status === 'ABERTO' ? (
                <Button
                  mode="contained-tonal"
                  compact
                  icon="trash-outline"
                  buttonColor={theme.colors.errorContainer}
                  textColor={theme.colors.onErrorContainer}
                  onPress={onDelete}
                  style={styles.actionBtn}
                >
                  Cancelar
                </Button>
              ) : (
                onDelete && (
                  <Chip
                    compact
                    mode="outlined"
                    icon="lock-closed-outline"
                    style={styles.lockedChip}
                  >
                    Em OS
                  </Chip>
                )
              )}
            </Surface>
          </>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
    borderRadius: radius.lg,
  },
  content: {
    paddingVertical: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.sm + 2,
    backgroundColor: 'transparent',
  },
  chipText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  protocolText: {
    marginLeft: 'auto',
    fontWeight: '700',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    marginBottom: spacing.sm,
    backgroundColor: 'transparent',
  },
  titleTextWrap: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  thumbnail: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
  },
  description: {
    marginBottom: spacing.sm + 2,
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: 'transparent',
  },
  locationRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'transparent',
  },
  locationText: {
    flex: 1,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    backgroundColor: 'transparent',
  },
  aiBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: spacing.sm + 2,
    padding: spacing.sm + 2,
    borderRadius: radius.md,
  },
  aiText: {
    flex: 1,
    lineHeight: 17,
  },
  actionsDivider: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs + 2,
    backgroundColor: 'transparent',
  },
  actionBtn: {
    flex: 1,
    borderRadius: radius.sm,
  },
  lockedChip: {
    borderRadius: radius.sm,
  },
});
