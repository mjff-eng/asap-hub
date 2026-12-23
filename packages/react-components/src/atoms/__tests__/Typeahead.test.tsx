import { findParentWithStyle } from '@asap-hub/dom-test-utils';
import { waitFor } from '@testing-library/dom';
import { fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { colour } from '../../colors';
import Typeahead from '../Typeahead';

it('shows the selected value', () => {
  const { getByDisplayValue } = render(
    <Typeahead suggestions={['LHR']} value="LHR" />,
  );
  expect(getByDisplayValue('LHR')).toBeVisible();
});

it('when empty shows a placeholder message', () => {
  const { container } = render(<Typeahead suggestions={['LHR']} value="" />);
  expect(container).toHaveTextContent(/start typing/i);
});

it('opens a menu to select from on click', async () => {
  const handleChange = jest.fn();
  const { getByText, getByDisplayValue } = render(
    <Typeahead suggestions={['LHR', 'LGW']} value="" onChange={handleChange} />,
  );

  await userEvent.click(getByDisplayValue(''));
  await userEvent.click(getByText('LGW'));
  expect(handleChange).toHaveBeenLastCalledWith('LGW');
});

it('opens a filtered menu to select from when typing', async () => {
  const handleChange = jest.fn();
  const { getByText, queryByText, getByDisplayValue } = render(
    <Typeahead
      suggestions={['LHR', 'LGW', 'LTN']}
      value=""
      onChange={handleChange}
    />,
  );

  await userEvent.type(getByDisplayValue(''), 'LT');
  expect(queryByText('LGW')).not.toBeInTheDocument();

  await userEvent.click(getByText('LTN'));
  expect(handleChange).toHaveBeenLastCalledWith('LTN');
});

it('allows non-suggested input', async () => {
  const handleChange = jest.fn();
  const { getByDisplayValue } = render(
    <Typeahead suggestions={['LHR', 'LGW']} value="" onChange={handleChange} />,
  );
  await userEvent.type(getByDisplayValue(''), 'LTN');
  expect(handleChange).toHaveBeenLastCalledWith('LTN');
});

it('shows the focused suggestion in the brand colour', async () => {
  const { getByText, getByDisplayValue } = render(
    <Typeahead suggestions={['LHR', 'LGW']} value="" />,
  );
  await userEvent.click(getByDisplayValue(''));
  expect(getByText('LGW').closest('[id*="-option-"]')).not.toHaveStyleRule(
    'color',
    colour.foreground.brand,
  );

  fireEvent.mouseOver(getByText('LGW'));
  expect(getByText('LGW').closest('[id*="-option-"]')).toHaveStyleRule(
    'color',
    colour.foreground.brand,
  );
});

it('gets greyed out when disabled', () => {
  const { container, rerender } = render(
    <Typeahead suggestions={['LHR', 'LGW']} value="LHR" enabled={false} />,
  );
  // In react-select v5, the control element has the color/background styles
  const disabledControl = container.querySelector('[aria-disabled="true"]');
  expect(disabledControl).not.toBeNull();
  expect(disabledControl).toHaveStyleRule('color', colour.foreground.tertiary);
  expect(disabledControl).toHaveStyleRule(
    'background-color',
    colour.background.disabled,
  );
  const disabledInput = container.querySelector('textarea');
  expect(disabledInput).toBeDisabled();

  rerender(<Typeahead suggestions={['LHR', 'LGW']} value="LHR" />);
  // After rerender, there's no aria-disabled, so we find control by class pattern
  const enabledControl = container.querySelector(
    '[class*="-container"] > div:not([aria-disabled])',
  );
  expect(enabledControl).not.toBeNull();
  expect(enabledControl).not.toHaveStyleRule(
    'color',
    colour.foreground.tertiary,
  );
  expect(enabledControl).not.toHaveStyleRule(
    'background-color',
    colour.background.disabled,
  );
  const enabledInput = container.querySelector('textarea');
  expect(enabledInput).not.toBeDisabled();
});

describe('invalidity', () => {
  it('makes the value red', () => {
    const { container, rerender } = render(
      <Typeahead suggestions={['LHR', 'LGW']} value="LHR" />,
    );
    // In react-select v5, use findParentWithStyle from the input to check invalid state via borderColor
    const inputBefore = container.querySelector('textarea')!;
    expect(
      findParentWithStyle(inputBefore, 'borderStyle')?.element,
    ).not.toHaveStyleRule('border-color', colour.border.error);

    rerender(
      <Typeahead
        suggestions={['LHR', 'LGW']}
        value="LHR"
        customValidationMessage="Nope."
      />,
    );
    // After rerender with validation message, control should have the error border
    const inputAfter = container.querySelector('textarea')!;
    expect(
      findParentWithStyle(inputAfter, 'borderStyle')?.element,
    ).toHaveStyleRule('border-color', colour.border.error);
  });

  it('is caused by being empty when required', async () => {
    const { getByDisplayValue, container } = render(
      <Typeahead suggestions={['LHR', 'LGW']} value="LHR" required />,
    );
    await userEvent.clear(getByDisplayValue('LHR'));
    await userEvent.tab();
    await waitFor(() => {
      // In react-select v5, use findParentWithStyle from the input to check invalid state via borderColor
      const inputElement = container.querySelector('textarea')!;
      expect(
        findParentWithStyle(inputElement, 'borderStyle')?.element,
      ).toHaveStyleRule('border-color', colour.border.error);
    });
  });
});

describe('async', () => {
  it('displays value', async () => {
    const loadOptions = jest.fn().mockResolvedValue(['example']);
    const { getByDisplayValue } = render(
      <Typeahead loadOptions={loadOptions} value="example" required />,
    );
    await waitFor(() => {
      expect(getByDisplayValue('example')).toBeVisible();
    });
  });
  it('displays and able to select suggestions', async () => {
    const loadOptions = jest.fn().mockResolvedValue(['test']);
    const onChange = jest.fn();
    const { getByDisplayValue, getByText } = render(
      <Typeahead
        loadOptions={loadOptions}
        value=""
        required
        onChange={onChange}
      />,
    );
    const input = getByDisplayValue('');
    await userEvent.type(input, 't');

    await waitFor(() => {
      const menuItem = getByText('test');
      expect(menuItem).toBeVisible();
      fireEvent.click(menuItem);
    });
    expect(onChange).toHaveBeenCalledWith('test');
  });

  it('allows unknown options to be entered', async () => {
    const loadOptions = jest.fn().mockResolvedValue([]);
    const onChange = jest.fn();
    const { getByDisplayValue } = render(
      <Typeahead
        loadOptions={loadOptions}
        value=""
        required
        onChange={onChange}
      />,
    );
    const input = getByDisplayValue('');
    await userEvent.type(input, 'example');

    await waitFor(() => expect(onChange).toHaveBeenCalledWith('example'));
  });
});

describe('multi-line value', () => {
  it('renders the value in a textarea so that it can wrap', () => {
    const { getByDisplayValue } = render(
      <Typeahead suggestions={[]} value="A very long institution name" />,
    );
    expect(getByDisplayValue('A very long institution name').tagName).toBe(
      'TEXTAREA',
    );
  });

  it('replaces pasted line breaks with a space', async () => {
    const handleChange = jest.fn();
    const { getByDisplayValue } = render(
      <Typeahead suggestions={[]} value="" onChange={handleChange} />,
    );
    await userEvent.click(getByDisplayValue(''));
    await userEvent.paste('University\nof London');
    expect(handleChange).toHaveBeenLastCalledWith('University of London');
  });

  it('submits the form on Enter instead of adding a line break', async () => {
    const handleSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault(),
    );
    const handleChange = jest.fn();
    const loadOptions = jest.fn().mockResolvedValue([]);
    const { getByDisplayValue } = render(
      <form onSubmit={handleSubmit}>
        <Typeahead
          loadOptions={loadOptions}
          value="LHR"
          onChange={handleChange}
        />
      </form>,
    );
    await userEvent.type(getByDisplayValue('LHR'), '{Enter}');
    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('selects the focused suggestion on Enter without submitting', async () => {
    const handleSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault(),
    );
    const handleChange = jest.fn();
    const { getByDisplayValue } = render(
      <form onSubmit={handleSubmit}>
        <Typeahead
          suggestions={['LHR', 'LGW']}
          value=""
          onChange={handleChange}
        />
      </form>,
    );
    await userEvent.type(getByDisplayValue(''), 'LG{Enter}');
    expect(handleChange).toHaveBeenLastCalledWith('LGW');
    expect(handleSubmit).not.toHaveBeenCalled();
  });
});
