const moment = require('moment-timezone');

class TimeService {
  constructor() {
    this.defaultTimezone = process.env.DEFAULT_TIMEZONE || 'Asia/Kolkata';
  }

  // Format timestamp for display (absolute time, not relative)
  formatDisplayTime(timestamp, timezone = this.defaultTimezone) {
    if (!timestamp) return null;
    
    return moment(timestamp)
      .tz(timezone)
      .format('h:mm A, DD MMM YYYY');
  }

  // Format for API responses
  formatApiTime(timestamp, timezone = this.defaultTimezone) {
    if (!timestamp) return null;
    
    return {
      iso: moment(timestamp).toISOString(),
      display: this.formatDisplayTime(timestamp, timezone),
      timezone: timezone
    };
  }

  // Get current timestamp in UTC
  getCurrentUTC() {
    return moment.utc().toISOString();
  }

  // Parse and validate ISO timestamp
  parseISOTimestamp(isoString) {
    const parsed = moment(isoString);
    if (!parsed.isValid()) {
      throw new Error('Invalid timestamp format. Use ISO 8601 format.');
    }
    return parsed.utc().toISOString();
  }

  // Calculate hours between two timestamps
  calculateHoursDifference(startTime, endTime = null) {
    const start = moment(startTime);
    const end = endTime ? moment(endTime) : moment();
    
    return Math.abs(end.diff(start, 'hours', true));
  }

  // Check if timestamp is within last N hours
  isWithinHours(timestamp, hours) {
    const diff = this.calculateHoursDifference(timestamp);
    return diff <= hours;
  }

  // Get start of day in timezone
  getStartOfDay(timezone = this.defaultTimezone) {
    return moment.tz(timezone).startOf('day').utc().toISOString();
  }

  // Get end of day in timezone
  getEndOfDay(timezone = this.defaultTimezone) {
    return moment.tz(timezone).endOf('day').utc().toISOString();
  }

  // Format duration in human readable format
  formatDuration(hours) {
    if (hours < 1) {
      return `${Math.round(hours * 60)} minutes`;
    } else if (hours < 24) {
      return `${Math.round(hours)} hours`;
    } else {
      const days = Math.floor(hours / 24);
      const remainingHours = Math.round(hours % 24);
      return `${days} days${remainingHours > 0 ? ` ${remainingHours} hours` : ''}`;
    }
  }

  // Get time ranges for queries
  getTimeRanges() {
    const now = moment.utc();
    
    return {
      last24Hours: now.clone().subtract(24, 'hours').toISOString(),
      last7Days: now.clone().subtract(7, 'days').toISOString(),
      last30Days: now.clone().subtract(30, 'days').toISOString(),
      startOfToday: now.clone().startOf('day').toISOString(),
      startOfWeek: now.clone().startOf('week').toISOString(),
      startOfMonth: now.clone().startOf('month').toISOString()
    };
  }

  // Validate timezone
  isValidTimezone(timezone) {
    return moment.tz.zone(timezone) !== null;
  }
}

module.exports = new TimeService();