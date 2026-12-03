import { PerformanceMetrics } from '@asap-hub/model';
import {
  aboveAverageIcon,
  averageIcon,
  belowAverageIcon,
  informationInverseIcon,
  happyFaceIcon,
  neutralFaceIcon,
  sadFaceIcon,
} from '../icons';

export const getPerformanceIcon = (
  value: number,
  performanceMetrics: PerformanceMetrics,
  isLimitedData: boolean = false,
) => {
  if (isLimitedData) {
    return informationInverseIcon;
  }

  if (value <= performanceMetrics.belowAverageMax) {
    return belowAverageIcon;
  }

  if (
    value >= performanceMetrics.averageMin &&
    value <= performanceMetrics.averageMax
  ) {
    return averageIcon;
  }

  return aboveAverageIcon;
};

export const getPerformanceText = (
  value: number,
  performanceMetrics: PerformanceMetrics,
  isLimitedData: boolean = false,
) => {
  if (isLimitedData) {
    return 'Limited Data';
  }

  if (value <= performanceMetrics.belowAverageMax) {
    return 'Below';
  }

  if (
    value >= performanceMetrics.averageMin &&
    value <= performanceMetrics.averageMax
  ) {
    return 'Average';
  }

  return 'Above';
};

export const getPerformanceMoodIcon = (
  percentage: number | null,
  isLimitedData: boolean = false,
) => {
  if (isLimitedData || percentage === null) {
    return informationInverseIcon;
  }
  if (percentage >= 90) {
    return happyFaceIcon;
  }
  if (percentage >= 80) {
    return neutralFaceIcon;
  }
  return sadFaceIcon;
};

export const getPerformanceMoodLabel = (
  percentage: number | null,
  isLimitedData: boolean = false,
) => {
  if (isLimitedData || percentage === null) {
    return 'There is limited available data to calculate this metric at this time.';
  }
  if (percentage >= 90) {
    return 'Outstanding: 90% – 100%\nKeep up the good work!';
  }
  if (percentage >= 80) {
    return 'Adequate: 80% – 89%';
  }
  return 'Needs Improvement: 0% – 79%';
};
