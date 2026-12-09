module.exports.description =
  'Create interestGroups and interestGroupLeaders content models';

module.exports.up = (migration) => {
  const interestGroupLeaders = migration
    .createContentType('interestGroupLeaders')
    .name('Interest Group Leaders')
    .description('')
    .displayField('role');

  interestGroupLeaders
    .createField('user')
    .name('User')
    .type('Link')
    .localized(false)
    .required(true)
    .validations([
      {
        linkContentType: ['users'],
      },
    ])
    .disabled(false)
    .omitted(false)
    .linkType('Entry');

  interestGroupLeaders
    .createField('role')
    .name('Role')
    .type('Symbol')
    .localized(false)
    .required(true)
    .validations([
      {
        in: ['Chair', 'Project Manager'],
      },
    ])
    .disabled(false)
    .omitted(false);

  interestGroupLeaders
    .createField('inactiveSinceDate')
    .name('Inactive Since')
    .type('Date')
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false);

  interestGroupLeaders.changeFieldControl(
    'user',
    'builtin',
    'entryLinkEditor',
    {
      showLinkEntityAction: true,
      showCreateEntityAction: false,
    },
  );
  interestGroupLeaders.changeFieldControl('role', 'builtin', 'dropdown', {});
  interestGroupLeaders.changeFieldControl(
    'inactiveSinceDate',
    'builtin',
    'datePicker',
    {},
  );

  const interestGroups = migration
    .createContentType('interestGroups')
    .name('Interest Groups')
    .description('')
    .displayField('title');

  interestGroups
    .createField('title')
    .name('Title')
    .type('Symbol')
    .localized(false)
    .required(true)
    .validations([])
    .disabled(false)
    .omitted(false);

  interestGroups
    .createField('shortDescription')
    .name('Short Description')
    .type('Symbol')
    .localized(false)
    .required(true)
    .validations([])
    .disabled(false)
    .omitted(false);

  interestGroups
    .createField('active')
    .name('Active')
    .type('Boolean')
    .localized(false)
    .required(true)
    .validations([])
    .defaultValue({
      'en-US': true,
    })
    .disabled(false)
    .omitted(false);

  interestGroups
    .createField('description')
    .name('Description')
    .type('RichText')
    .localized(false)
    .required(true)
    .validations([
      {
        size: {
          max: 2500,
        },
      },
      {
        enabledMarks: [
          'bold',
          'italic',
          'underline',
          'code',
          'superscript',
          'subscript',
        ],
        message:
          'Only bold, italic, underline, code, superscript, and subscript marks are allowed',
      },
      {
        enabledNodeTypes: [
          'heading-1',
          'heading-2',
          'heading-3',
          'heading-4',
          'heading-5',
          'heading-6',
          'ordered-list',
          'unordered-list',
          'hr',
          'blockquote',
          'embedded-asset-block',
          'table',
          'hyperlink',
          'embedded-entry-inline',
        ],

        message:
          'Only heading 1, heading 2, heading 3, heading 4, heading 5, heading 6, ordered list, unordered list, horizontal rule, quote, asset, table, link to Url, and inline entry nodes are allowed',
      },
      {
        nodes: {
          'embedded-asset-block': [
            {
              size: {
                min: null,
                max: 10,
              },

              message: null,
            },
          ],

          'embedded-entry-inline': [
            {
              size: {
                min: null,
                max: 10,
              },

              message: null,
            },
          ],
        },
      },
    ])
    .disabled(false)
    .omitted(false);

  interestGroups
    .createField('calendar')
    .name('Calendar')
    .type('Link')
    .localized(false)
    .required(false)
    .validations([
      {
        linkContentType: ['calendars'],
      },
    ])
    .disabled(false)
    .omitted(false)
    .linkType('Entry');

  interestGroups
    .createField('leaders')
    .name('Leaders')
    .type('Array')
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false)
    .items({
      type: 'Link',
      validations: [
        {
          linkContentType: ['interestGroupLeaders'],
        },
      ],

      linkType: 'Entry',
    });

  interestGroups
    .createField('contactEmail')
    .name('Contact Email')
    .type('Symbol')
    .localized(false)
    .required(true)
    .validations([
      {
        regexp: {
          pattern: '^\\w[\\w.\\-+]*@([\\w-]+\\.)+[\\w-]+$',
          flags: null,
        },
      },
    ])
    .disabled(false)
    .omitted(false);

  interestGroups
    .createField('googleDrive')
    .name('Access Drive')
    .type('Symbol')
    .localized(false)
    .required(false)
    .validations([
      {
        regexp: {
          pattern:
            '^(ftp|http|https):\\/\\/(\\w+:{0,1}\\w*@)?(\\S+)(:[0-9]+)?(\\/|\\/([\\w#!:.?+=&%@!\\-/]))?$',
          flags: null,
        },
      },
    ])
    .disabled(false)
    .omitted(false);

  interestGroups
    .createField('projects')
    .name('Projects')
    .type('Array')
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false)
    .items({
      type: 'Link',
      validations: [
        {
          linkContentType: ['projects'],
        },
      ],

      linkType: 'Entry',
    });

  interestGroups
    .createField('tags')
    .name('Tags')
    .type('Array')
    .localized(false)
    .required(false)
    .validations([])
    .disabled(false)
    .omitted(false)
    .items({
      type: 'Link',
      validations: [
        {
          linkContentType: ['tags'],
        },
      ],

      linkType: 'Entry',
    });

  interestGroups.changeFieldControl('title', 'builtin', 'singleLine', {});
  interestGroups.changeFieldControl(
    'shortDescription',
    'builtin',
    'singleLine',
    {},
  );
  interestGroups.changeFieldControl(
    'description',
    'builtin',
    'richTextEditor',
    {},
  );
  interestGroups.changeFieldControl('active', 'builtin', 'boolean', {
    helpText:
      'Active groups have Subscribe buttons and Calendar and Upcoming Events tabs',
    trueLabel: 'Yes',
    falseLabel: 'No',
  });
  interestGroups.changeFieldControl('calendar', 'builtin', 'entryLinkEditor', {
    showLinkEntityAction: true,
    showCreateEntityAction: false,
  });
  interestGroups.changeFieldControl('leaders', 'app', 'Yp64pYYDuRNHdvAAAJPYa', {
    entityName: 'user',
    showUserEmail: true,
    showLinkEntityAction: false,
    showCreateEntityAction: true,
  });
  interestGroups.changeFieldControl(
    'contactEmail',
    'builtin',
    'singleLine',
    {},
  );
  interestGroups.changeFieldControl('googleDrive', 'builtin', 'urlEditor', {
    helpText: 'URL must start with http:// or https://',
  });
  interestGroups.changeFieldControl('projects', 'builtin', 'entryLinksEditor', {
    bulkEditing: false,
    showLinkEntityAction: true,
    showCreateEntityAction: false,
  });
};

module.exports.down = (migration) => {
  migration.deleteContentType('interestGroups');
  migration.deleteContentType('interestGroupLeaders');
};
