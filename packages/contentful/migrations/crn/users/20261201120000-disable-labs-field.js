module.exports.description =
  'Make the old Labs field read-only in favour of Lab Memberships';

module.exports.up = (migration) => {
  const users = migration.editContentType('users');

  users.editField('labs').disabled(true);

  users.changeFieldControl('labs', 'builtin', 'entryLinksEditor', {
    helpText:
      'This field is read-only and will be removed. Use "Lab Memberships" to manage the labs of this user.',
    showLinkEntityAction: false,
    showCreateEntityAction: false,
  });
};

module.exports.down = (migration) => {
  const users = migration.editContentType('users');

  users.editField('labs').disabled(false);

  users.changeFieldControl('labs', 'builtin', 'entryLinksEditor', {});
};
