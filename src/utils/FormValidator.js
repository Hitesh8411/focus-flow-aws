/**
 * FormValidator - Validates session form inputs
 */
export class FormValidator {
  static validateSessionName(name) {
    if (!name || name.trim().length === 0) {
      return { valid: false, error: 'Session name is required' };
    }
    if (name.trim().length < 3) {
      return { valid: false, error: 'Session name must be at least 3 characters' };
    }
    return { valid: true, error: null };
  }

  static validateStudyDuration(duration) {
    const num = Number(duration);
    if (isNaN(num) || num === '') {
      return { valid: false, error: 'Study duration is required' };
    }
    if (num < 5) {
      return { valid: false, error: 'Study duration must be at least 5 minutes' };
    }
    if (num > 180) {
      return { valid: false, error: 'Study duration cannot exceed 180 minutes' };
    }
    return { valid: true, error: null };
  }

  static validateBreakDuration(duration) {
    const num = Number(duration);
    if (isNaN(num) || num === '') {
      return { valid: false, error: 'Break duration is required' };
    }
    if (num < 2) {
      return { valid: false, error: 'Break duration must be at least 2 minutes' };
    }
    if (num > 60) {
      return { valid: false, error: 'Break duration cannot exceed 60 minutes' };
    }
    return { valid: true, error: null };
  }

  static validateTotalCycles(cycles) {
    const num = Number(cycles);
    if (isNaN(num) || num === '') {
      return { valid: false, error: 'Number of cycles is required' };
    }
    if (num < 1) {
      return { valid: false, error: 'Must have at least 1 cycle' };
    }
    if (num > 20) {
      return { valid: false, error: 'Cannot exceed 20 cycles' };
    }
    return { valid: true, error: null };
  }

  static validateForm(formData) {
    const errors = {
      sessionName: FormValidator.validateSessionName(formData.sessionName),
      studyDuration: FormValidator.validateStudyDuration(formData.studyDuration),
      breakDuration: FormValidator.validateBreakDuration(formData.breakDuration),
      totalCycles: FormValidator.validateTotalCycles(formData.totalCycles)
    };

    const isValid = Object.values(errors).every(result => result.valid);

    return {
      isValid,
      errors
    };
  }
}
