export const getCurrentLabMemberships = <Lab>(labsCollection: {
  items: Array<Lab | null>;
}) => ({
  items: labsCollection.items.map(
    (lab) =>
      lab && {
        startDate: '2020-01-01T00:00:00.000Z',
        endDate: null,
        lab,
      },
  ),
});
