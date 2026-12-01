import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  MultipleEntryReferenceEditor,
  CustomEntityCardProps,
  useEntity,
} from '@contentful/field-editor-reference';
import { entityHelpers } from '@contentful/field-editor-shared';
import {
  EntryCard,
  MenuItem,
  Badge,
  Heading,
  Paragraph,
  Text,
  EntityStatus,
  EntryCardProps,
  Box,
  formatRelativeDateTime,
} from '@contentful/f36-components';
import { FieldExtensionSDK, Entry } from '@contentful/app-sdk';
import { useSDK, useAutoResizer } from '@contentful/react-apps-toolkit';

const capitalizeFirstLetter = (str: string) =>
  str.slice(0, 1).toUpperCase() + str.slice(1);

const toDateOnly = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`;

export const isEnded = (
  endDate?: string | null,
  today: string = toDateOnly(new Date()),
) => !!endDate && endDate.slice(0, 10) <= today;

const formatDateOnly = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

type EntryLink = { sys: { id: string } };
type EndDates = Record<string, string | undefined>;

export const sortEndedLast = <T extends EntryLink | null | undefined>(
  links: T[] | undefined,
  endDates: EndDates,
  today?: string,
): T[] | undefined => {
  if (!links) {
    return links;
  }
  const ended = (link: T) => isEnded(link && endDates[link.sys.id], today);
  return [
    ...links.filter((link) => !ended(link)),
    ...links.filter((link) => ended(link)),
  ];
};

type CustomEntryCardProps = CustomEntityCardProps & { entity: Entry };
type CardProps = {
  actions: EntryCardProps['actions'];
  onClick: CustomEntityCardProps['onEdit'];
  status: EntityStatus;
};
type MembershipCardProps = {
  entityName: string;
  showUserEmail: boolean;
  booleanField: boolean | null;
  id: string;
  role?: string;
  workstreamRole?: string;
  inactiveSince?: string;
  startDate?: string;
  endDate?: string;
} & CardProps;

const MembershipCard = ({
  entityName,
  showUserEmail,
  booleanField,
  id,
  actions,
  inactiveSince,
  startDate,
  endDate,
  role,
  workstreamRole,
  onClick,
  status,
}: MembershipCardProps) => {
  const { data } = useEntity<Entry>('Entry', id);
  if (!data) {
    return <EntryCard isLoading />;
  }

  const getEntityDisplayName = () => {
    switch (entityName) {
      case 'user':
        return `${data.fields.firstName?.['en-US']} ${data.fields.lastName?.['en-US']}`;
      case 'team':
        return data.fields.displayName?.['en-US'];
      case 'projectMember':
        const contentType = data?.sys?.contentType?.sys?.id;
        return contentType === 'users'
          ? `${data.fields.firstName?.['en-US']} ${data.fields.lastName?.['en-US']}`
          : data.fields.displayName?.['en-US'];
      case 'lab':
      case 'contributingCohort':
        return data.fields.name?.['en-US'];
      default:
        throw new Error('Unknown entity');
    }
  };

  const getEntryCardTitle = (entityName: string) =>
    entityName === 'projectMember'
      ? 'Project Member'
      : capitalizeFirstLetter(entityName);

  return (
    <EntryCard
      contentType={getEntryCardTitle(entityName)}
      actions={actions}
      onClick={onClick}
      status={status}
    >
      <Heading marginBottom="none">{getEntityDisplayName()}</Heading>
      {entityName === 'user' &&
        showUserEmail &&
        data.fields.email?.['en-US'] && (
          <Paragraph marginBottom="none">
            {data.fields.email?.['en-US']}
          </Paragraph>
        )}
      {booleanField !== null && (
        <Paragraph marginBottom="none">
          {String(booleanField) === 'true' ? 'Yes' : 'No'}
        </Paragraph>
      )}
      {role && <Paragraph marginBottom="none">{role}</Paragraph>}
      {workstreamRole && (
        <Paragraph marginBottom="none">{workstreamRole}</Paragraph>
      )}
      {inactiveSince && (
        <Box display="inline">
          <Badge variant="secondary">
            Inactive since {formatRelativeDateTime(inactiveSince)}
          </Badge>
        </Box>
      )}
      {startDate && (
        <Paragraph marginBottom="none">
          Start Date: {formatDateOnly(startDate)}
        </Paragraph>
      )}
      {endDate && (
        <Paragraph marginBottom="none">
          End Date: {formatDateOnly(endDate)}
        </Paragraph>
      )}
      {isEnded(endDate) && (
        <Box display="inline">
          <Badge variant="secondary">Ended</Badge>
        </Box>
      )}
    </EntryCard>
  );
};

const MissingMembershipCard = ({
  entityName,
  actions,
  onClick,
  status,
}: { entityName: string } & CardProps) => (
  <EntryCard
    contentType={capitalizeFirstLetter(entityName)}
    actions={actions}
    onClick={onClick}
    status={status}
  >
    <Text fontColor="colorNegative">{`No ${entityName} selected`}</Text>
  </EntryCard>
);

type ParameterInstance = {
  entityName: string;
  showUserEmail: boolean;
  booleanFieldName: string;
};

const Card = ({ entity, onEdit, onRemove }: CustomEntryCardProps) => {
  const sdk = useSDK<FieldExtensionSDK>();
  const { fields, sys } = entity;
  const { entityName, showUserEmail, booleanFieldName } = sdk.parameters
    .instance as ParameterInstance;
  const entityId = fields[entityName]?.['en-US'].sys.id;
  const role = fields.role?.['en-US'];
  const workstreamRole = fields.workstreamRole?.['en-US'];
  const inactiveSince = fields.inactiveSinceDate?.['en-US'];
  const booleanField = fields[booleanFieldName]?.['en-US'];
  const isLab = entityName === 'lab';
  const startDate = isLab ? fields.startDate?.['en-US'] : undefined;
  const endDate = isLab ? fields.endDate?.['en-US'] : undefined;
  const removeMembership = async () => {
    if (sys.publishedVersion) {
      await sdk.space.unpublishEntry(entity);
    }
    await sdk.space.deleteEntry(entity);
    if (onRemove) {
      onRemove();
    }
  };

  const status = entityHelpers.getEntryStatus(sys);

  const defaultProps = {
    contentType: capitalizeFirstLetter(entityName),
    actions: [
      <MenuItem key="remove" onClick={removeMembership}>
        Remove
      </MenuItem>,
    ],
    status,
    onClick: onEdit,
  };

  return entityId ? (
    <MembershipCard
      {...defaultProps}
      entityName={entityName}
      showUserEmail={showUserEmail}
      booleanField={booleanField ?? null}
      id={entityId}
      role={role}
      workstreamRole={workstreamRole}
      inactiveSince={inactiveSince}
      startDate={startDate}
      endDate={endDate}
    />
  ) : (
    <MissingMembershipCard entityName={entityName} {...defaultProps} />
  );
};

export const CustomCard = ({ entity, ...props }: CustomEntityCardProps) => (
  <Card {...props} entity={entity as Entry} />
);

const useEndedLastSdk = (sdk: FieldExtensionSDK, enabled: boolean) => {
  const [endDates, setEndDates] = useState<EndDates>();

  const load = useCallback(async () => {
    const ids = ((sdk.field.getValue() as (EntryLink | null)[]) ?? [])
      .filter((link): link is EntryLink => !!link)
      .map((link) => link.sys.id);
    if (!ids.length) {
      setEndDates({});
      return;
    }
    try {
      const { items } = await sdk.cma.entry.getMany({
        query: {
          'sys.id[in]': ids.join(','),
          limit: ids.length,
        },
      });
      setEndDates(
        Object.fromEntries(
          items.map((entry) => [
            entry.sys.id,
            entry.fields?.endDate?.['en-US'],
          ]),
        ),
      );
    } catch (error) {
      // Without the dates the list keeps the stored order.
      // eslint-disable-next-line no-console
      console.error('Could not load lab membership end dates', error);
      setEndDates((current) => current ?? {});
    }
  }, [sdk]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    load();
    const offValueChanged = sdk.field.onValueChanged(() => {
      load();
    });
    const offSlideIn = sdk.navigator.onSlideInNavigation(
      ({ oldSlideLevel, newSlideLevel }) => {
        // the admin came back from editing a membership
        if (newSlideLevel < oldSlideLevel) {
          load();
        }
      },
    );
    return () => {
      offValueChanged();
      offSlideIn();
    };
  }, [enabled, load, sdk]);

  return useMemo(() => {
    if (!enabled) {
      return { editorSdk: sdk, order: 'default' };
    }
    if (!endDates) {
      return { editorSdk: undefined, order: 'loading' };
    }
    const field = new Proxy(sdk.field, {
      get(target, prop) {
        if (prop === 'getValue') {
          return () => sortEndedLast(target.getValue(), endDates);
        }
        if (prop === 'onValueChanged') {
          return (callback: (value: EntryLink[] | undefined) => void) =>
            target.onValueChanged((value: EntryLink[] | undefined) =>
              callback(sortEndedLast(value, endDates)),
            );
        }
        const value = Reflect.get(target, prop);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
    const order = (
      sortEndedLast(sdk.field.getValue() as (EntryLink | null)[], endDates) ??
      []
    )
      .map((link) => link?.sys.id)
      .join(',');
    return { editorSdk: { ...sdk, field } as FieldExtensionSDK, order };
  }, [enabled, endDates, sdk]);
};

const Field = () => {
  const sdk = useSDK<FieldExtensionSDK>();
  const { entityName } = sdk.parameters.instance as ParameterInstance;
  const { editorSdk, order } = useEndedLastSdk(sdk, entityName === 'lab');
  useAutoResizer();

  if (!editorSdk) {
    return <EntryCard isLoading />;
  }

  return (
    <MultipleEntryReferenceEditor
      key={order}
      isInitiallyDisabled={false}
      hasCardEditActions={true}
      renderCustomCard={CustomCard}
      parameters={{
        instance: {
          showLinkEntityAction: false,
          showCreateEntityAction: true,
          bulkEditing: false,
        },
      }}
      viewType="link"
      sdk={editorSdk}
      actionLabels={{
        createNew: () => 'Add',
      }}
    />
  );
};

export default Field;
