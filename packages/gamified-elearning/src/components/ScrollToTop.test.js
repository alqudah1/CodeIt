import { render } from '@testing-library/react';
import ScrollToTop, { shouldGoToTop } from './ScrollToTop';

let mockLocation = { pathname: '/a', hash: '' };
let mockType = 'PUSH';
jest.mock('react-router-dom', () => ({
  useLocation: () => mockLocation,
  useNavigationType: () => mockType,
}), { virtual: true });

describe('where a page opens', () => {
  test('a link to a new address opens at the top', () => {
    expect(shouldGoToTop('PUSH', '/learn-python-for-kids', '/pricing', '')).toBe(true);
    expect(shouldGoToTop('REPLACE', '/join', '/home', '')).toBe(true);
  });
  test('Back and Forward are left to the browser', () => {
    expect(shouldGoToTop('POP', '/pricing', '/learn-python-for-kids', '')).toBe(false);
  });
  test('the first page of a visit is left alone', () => {
    expect(shouldGoToTop('POP', null, '/pricing', '')).toBe(false);
    expect(shouldGoToTop('PUSH', null, '/pricing', '')).toBe(false);
  });
  test('the same page with a different question does not jump', () => {
    expect(shouldGoToTop('PUSH', '/builder', '/builder', '')).toBe(false);
  });
  test('a link to a section goes to the section, not the top', () => {
    expect(shouldGoToTop('PUSH', '/', '/pricing', '#codeit-plus')).toBe(false);
  });
});

describe('on the page', () => {
  beforeEach(() => { window.scrollTo = jest.fn(); });

  test('moving to a new address scrolls to the top, once', () => {
    mockLocation = { pathname: '/learn-python-for-kids', hash: '' }; mockType = 'POP';
    const { rerender } = render(<ScrollToTop />);
    expect(window.scrollTo).not.toHaveBeenCalled();
    mockLocation = { pathname: '/pricing', hash: '' }; mockType = 'PUSH';
    rerender(<ScrollToTop />);
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  test('going back does not', () => {
    mockLocation = { pathname: '/pricing', hash: '' }; mockType = 'PUSH';
    const { rerender } = render(<ScrollToTop />);
    mockLocation = { pathname: '/learn-python-for-kids', hash: '' }; mockType = 'POP';
    rerender(<ScrollToTop />);
    expect(window.scrollTo).not.toHaveBeenCalled();
  });
});
