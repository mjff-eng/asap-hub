import { validateInput } from '@asap-hub/server-common';
import { JSONSchemaType } from 'ajv';

type InterestGroupParameters = {
  interestGroupId: string;
};

const interestGroupParametersValidationSchema: JSONSchemaType<InterestGroupParameters> =
  {
    type: 'object',
    properties: {
      interestGroupId: { type: 'string' },
    },
    required: ['interestGroupId'],
    additionalProperties: false,
  };

export const validateInterestGroupParameters = validateInput(
  interestGroupParametersValidationSchema,
  {
    skipNull: false,
    coerce: true,
  },
);
