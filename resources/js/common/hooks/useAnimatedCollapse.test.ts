import { act, renderHook } from '@/test';

import { useAnimatedCollapse } from './useAnimatedCollapse';

// Mock ResizeObserver.
let resizeObserverCallback: ResizeObserverCallback;
const mockObserve = vi.fn();
const mockDisconnect = vi.fn();

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    vi.fn((callback: ResizeObserverCallback) => {
      resizeObserverCallback = callback;

      return {
        disconnect: mockDisconnect,
        observe: mockObserve,
        unobserve: vi.fn(),
      };
    }),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Hook: useAnimatedCollapse', () => {
  it('renders without crashing', () => {
    // ARRANGE
    const { result } = renderHook(() => useAnimatedCollapse());

    // ASSERT
    expect(result.current.isOpen).toBe(false);
    expect(result.current.contentHeight).toBe(0);
    expect(result.current.contentRef).toBeDefined();
    expect(typeof result.current.setIsOpen).toBe('function');
  });

  it('given the collapsible is closed, does not observe for resize changes', () => {
    // ARRANGE
    renderHook(() => useAnimatedCollapse());

    // ASSERT
    expect(mockObserve).not.toHaveBeenCalled();
  });

  it('given the collapsible is opened, starts observing the content element for resize changes', () => {
    // ARRANGE
    const { result } = renderHook(() => useAnimatedCollapse());

    const mockElement = document.createElement('div');
    Object.defineProperty(result.current.contentRef, 'current', {
      value: mockElement,
      writable: true,
    });

    // ACT
    act(() => {
      result.current.setIsOpen(true);
    });

    // ASSERT
    expect(mockObserve).toHaveBeenCalledWith(mockElement);
  });

  it('given the content resizes while open, updates the content height', () => {
    // ARRANGE
    const { result } = renderHook(() => useAnimatedCollapse());

    const mockElement = document.createElement('div');
    Object.defineProperty(mockElement, 'clientHeight', { value: 200, configurable: true });
    Object.defineProperty(mockElement, 'offsetHeight', { value: 200, configurable: true });
    Object.defineProperty(result.current.contentRef, 'current', {
      value: mockElement,
      writable: true,
    });

    act(() => {
      result.current.setIsOpen(true);
    });

    // ACT
    act(() => {
      resizeObserverCallback(
        [{ target: { clientHeight: 350 } } as unknown as ResizeObserverEntry],
        {} as ResizeObserver,
      );
    });

    // ASSERT
    expect(result.current.contentHeight).toBe(350);
  });

  it('given the collapsible is closed after being open, disconnects the observer', () => {
    // ARRANGE
    const { result } = renderHook(() => useAnimatedCollapse());

    const mockElement = document.createElement('div');
    Object.defineProperty(result.current.contentRef, 'current', {
      value: mockElement,
      writable: true,
    });

    act(() => {
      result.current.setIsOpen(true);
    });

    // ACT
    act(() => {
      result.current.setIsOpen(false);
    });

    // ASSERT
    expect(mockDisconnect).toHaveBeenCalled();
  });
});
