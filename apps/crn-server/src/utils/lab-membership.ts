type LabMembershipDates = {
  startDate?: string | null;
  endDate?: string | null;
};

type LabMembershipWithLab<Lab> = LabMembershipDates & {
  lab?: Lab | null;
};

const toDateOnly = (value: string | Date): string =>
  (typeof value === 'string' ? value : value.toISOString()).slice(0, 10);

export const isCurrentLabMembership = (
  membership: LabMembershipDates | null | undefined,
  at: Date = new Date(),
): boolean => {
  if (!membership?.startDate) {
    return false;
  }

  const today = toDateOnly(at);

  return (
    toDateOnly(membership.startDate) <= today &&
    (!membership.endDate || toDateOnly(membership.endDate) > today)
  );
};

export const getCurrentLabs = <Lab extends { sys: { id: string } }>(
  labMembershipsCollection:
    | { items: Array<LabMembershipWithLab<Lab> | null> }
    | null
    | undefined,
  at: Date = new Date(),
): Lab[] => {
  const labsById = new Map<string, Lab>();

  (labMembershipsCollection?.items || []).forEach((membership) => {
    if (
      membership?.lab &&
      isCurrentLabMembership(membership, at) &&
      !labsById.has(membership.lab.sys.id)
    ) {
      labsById.set(membership.lab.sys.id, membership.lab);
    }
  });

  return Array.from(labsById.values());
};
