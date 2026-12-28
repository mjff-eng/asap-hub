import '@emotion/jest';
import { pixels } from '@asap-hub/react-components';
import { render } from '@testing-library/react';
import UserMenuIcon from '../UserMenuIcon';

const { rem } = pixels;

describe('UserMenuIcon', () => {
  it('draws the icon at 20px', () => {
    const { container } = render(
      <UserMenuIcon icon={<svg width="2.5rem" height="2.5rem" />} />,
    );

    const wrapper = container.firstElementChild;
    expect(wrapper).toHaveStyleRule('width', rem(20), { target: 'svg' });
    expect(wrapper).toHaveStyleRule('height', rem(20), { target: 'svg' });
  });
});
