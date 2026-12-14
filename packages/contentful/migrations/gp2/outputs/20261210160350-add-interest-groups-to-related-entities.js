module.exports.description = 'Allow interest groups in output related entities';

module.exports.up = (migration) => {
  const outputs = migration.editContentType('outputs');
  outputs.editField('relatedEntities').items({
    type: 'Link',

    validations: [
      {
        linkContentType: ['workingGroups', 'projects', 'interestGroups'],
      },
    ],

    linkType: 'Entry',
  });

  outputs.changeFieldControl('relatedEntities', 'builtin', 'entryLinksEditor', {
    showCreateEntityAction: false,
  });
};

module.exports.down = (migration) => {
  const outputs = migration.editContentType('outputs');
  outputs.editField('relatedEntities').items({
    type: 'Link',

    validations: [
      {
        linkContentType: ['workingGroups', 'projects'],
      },
    ],

    linkType: 'Entry',
  });

  outputs.changeFieldControl(
    'relatedEntities',
    'builtin',
    'entryLinksEditor',
    {},
  );
};
