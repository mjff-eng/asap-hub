// jsdom has no scrollIntoView.
export const mockScrollIntoView = () => {
  const mockScroll: jest.MockedFunction<Element['scrollIntoView']> = jest.fn();

  beforeEach(() => {
    mockScroll.mockClear();
    Element.prototype.scrollIntoView = mockScroll;
  });
  afterEach(() => {
    // @ts-expect-error scrollIntoView is not optional but jsdom does not have it
    delete Element.prototype.scrollIntoView;
  });
  return mockScroll;
};
