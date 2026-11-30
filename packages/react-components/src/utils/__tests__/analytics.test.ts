import { PerformanceMetrics } from '@asap-hub/model';
import {
  aboveAverageIcon,
  averageIcon,
  belowAverageIcon,
  happyFaceIcon,
  neutralFaceIcon,
  sadFaceIcon,
  informationInverseIcon,
} from '../../icons';
import {
  getPerformanceIcon,
  getPerformanceText,
  getPerformanceMoodIcon,
  getPerformanceMoodLabel,
} from '../analytics';

describe('getPerformanceIcon', () => {
  const performanceMetrics: PerformanceMetrics = {
    belowAverageMin: 0,
    belowAverageMax: 4,
    averageMin: 5,
    averageMax: 10,
    aboveAverageMin: 11,
    aboveAverageMax: 20,
  };

  it('returns the icon matching the value range', () => {
    expect(getPerformanceIcon(3, performanceMetrics)).toBe(belowAverageIcon);
    expect(getPerformanceIcon(6, performanceMetrics)).toBe(averageIcon);
    expect(getPerformanceIcon(15, performanceMetrics)).toBe(aboveAverageIcon);
  });

  it('returns the limited data icon when isLimitedData is true', () => {
    expect(getPerformanceIcon(0, performanceMetrics, true)).toBe(
      informationInverseIcon,
    );
    expect(getPerformanceIcon(15, performanceMetrics, true)).toBe(
      informationInverseIcon,
    );
  });
});

describe('getPerformanceText', () => {
  const performanceMetrics: PerformanceMetrics = {
    belowAverageMin: 0,
    belowAverageMax: 4,
    averageMin: 5,
    averageMax: 10,
    aboveAverageMin: 11,
    aboveAverageMax: 20,
  };
  it('returns "Below" when value is below average', () => {
    expect(getPerformanceText(3, performanceMetrics)).toBe('Below');
  });
  it('returns "Average" when value is within average', () => {
    expect(getPerformanceText(6, performanceMetrics)).toBe('Average');
  });
  it('returns "Above" when value is above average', () => {
    expect(getPerformanceText(15, performanceMetrics)).toBe('Above');
  });
  it('returns "Limited Data" when isLimitedData is true', () => {
    expect(getPerformanceText(0, performanceMetrics, true)).toBe(
      'Limited Data',
    );
    expect(getPerformanceText(15, performanceMetrics, true)).toBe(
      'Limited Data',
    );
  });

  it('getPerformanceIcon returns correct icons for different percentages', () => {
    expect(getPerformanceMoodIcon(95, false)).toBe(happyFaceIcon);
    expect(getPerformanceMoodIcon(90, false)).toBe(happyFaceIcon);
    expect(getPerformanceMoodIcon(85, false)).toBe(neutralFaceIcon);
    expect(getPerformanceMoodIcon(80, false)).toBe(neutralFaceIcon);
    expect(getPerformanceMoodIcon(50, false)).toBe(sadFaceIcon);
    expect(getPerformanceMoodIcon(1, false)).toBe(sadFaceIcon);
    expect(getPerformanceMoodIcon(0, false)).toBe(sadFaceIcon);
    expect(getPerformanceMoodIcon(0, true)).toBe(informationInverseIcon);
    expect(getPerformanceMoodIcon(null, true)).toBe(informationInverseIcon);
    expect(getPerformanceMoodIcon(null, false)).toBe(informationInverseIcon);
  });

  it('getPerformanceMoodIcon defaults isLimitedData to false', () => {
    expect(getPerformanceMoodIcon(95)).toBe(happyFaceIcon);
    expect(getPerformanceMoodIcon(null)).toBe(informationInverseIcon);
  });
});

describe('getPerformanceMoodLabel', () => {
  it('returns limited data message when isLimitedData is true', () => {
    expect(getPerformanceMoodLabel(95, true)).toBe(
      'There is limited available data to calculate this metric at this time.',
    );
  });

  it('returns limited data message when percentage is null', () => {
    expect(getPerformanceMoodLabel(null, false)).toBe(
      'There is limited available data to calculate this metric at this time.',
    );
    expect(getPerformanceMoodLabel(null, true)).toBe(
      'There is limited available data to calculate this metric at this time.',
    );
  });

  it('returns outstanding message when percentage is 90 or above', () => {
    expect(getPerformanceMoodLabel(95, false)).toBe(
      'Outstanding: 90% – 100%\nKeep up the good work!',
    );
    expect(getPerformanceMoodLabel(90, false)).toBe(
      'Outstanding: 90% – 100%\nKeep up the good work!',
    );
  });

  it('returns adequate message when percentage is between 80 and 89', () => {
    expect(getPerformanceMoodLabel(85, false)).toBe('Adequate: 80% – 89%');
    expect(getPerformanceMoodLabel(80, false)).toBe('Adequate: 80% – 89%');
  });

  it('returns improvement message when percentage is below 80', () => {
    expect(getPerformanceMoodLabel(50, false)).toBe(
      'Needs Improvement: 0% – 79%',
    );
    expect(getPerformanceMoodLabel(1, false)).toBe(
      'Needs Improvement: 0% – 79%',
    );
    expect(getPerformanceMoodLabel(0, false)).toBe(
      'Needs Improvement: 0% – 79%',
    );
  });

  it('defaults isLimitedData to false', () => {
    expect(getPerformanceMoodLabel(95)).toBe(
      'Outstanding: 90% – 100%\nKeep up the good work!',
    );
    expect(getPerformanceMoodLabel(null)).toBe(
      'There is limited available data to calculate this metric at this time.',
    );
  });
});
