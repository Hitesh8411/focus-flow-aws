import { useState, useCallback, useMemo } from 'react';
import { FormValidator } from '../../utils/FormValidator';
import styles from '../../styles/components/SessionForm.module.css';

export default function SessionForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    sessionName: '',
    studyDuration: 25,
    breakDuration: 5,
    totalCycles: 4
  });

  const [errors, setErrors] = useState({
    sessionName: { valid: false, error: null },
    studyDuration: { valid: true, error: null },
    breakDuration: { valid: true, error: null },
    totalCycles: { valid: true, error: null }
  });

  const [touched, setTouched] = useState({
    sessionName: false,
    studyDuration: false,
    breakDuration: false,
    totalCycles: false
  });

  // Debounced validation
  const validateField = useCallback((fieldName, value) => {
    let result;
    
    switch (fieldName) {
      case 'sessionName':
        result = FormValidator.validateSessionName(value);
        break;
      case 'studyDuration':
        result = FormValidator.validateStudyDuration(value);
        break;
      case 'breakDuration':
        result = FormValidator.validateBreakDuration(value);
        break;
      case 'totalCycles':
        result = FormValidator.validateTotalCycles(value);
        break;
      default:
        return;
    }

    setErrors(prev => ({
      ...prev,
      [fieldName]: result
    }));
  }, []);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Only validate if field has been touched
    if (touched[name]) {
      validateField(name, value);
    }
  }, [touched, validateField]);

  const handleBlur = useCallback((e) => {
    const { name, value } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    validateField(name, value);
  }, [validateField]);

  const isFormValid = useMemo(() => {
    return Object.values(errors).every(result => result.valid);
  }, [errors]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      sessionName: true,
      studyDuration: true,
      breakDuration: true,
      totalCycles: true
    });

    // Validate all fields
    const validation = FormValidator.validateForm(formData);
    setErrors(validation.errors);

    if (validation.isValid) {
      onSubmit({
        sessionName: formData.sessionName.trim(),
        studyDuration: Number(formData.studyDuration),
        breakDuration: Number(formData.breakDuration),
        totalCycles: Number(formData.totalCycles)
      });
    }
  }, [formData, onSubmit]);

  const totalTime = useMemo(() => {
    const study = Number(formData.studyDuration) || 0;
    const breakTime = Number(formData.breakDuration) || 0;
    const cycles = Number(formData.totalCycles) || 0;
    
    // Total time = (study * cycles) + (break * (cycles - 1)) + final break if cycles > 0
    if (cycles === 0) return 0;
    const totalStudy = study * cycles;
    const totalBreak = breakTime * (cycles - 1);
    return totalStudy + totalBreak;
  }, [formData.studyDuration, formData.breakDuration, formData.totalCycles]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.leftSection}>
          <div className={styles.header}>
            <h1 className={styles.title}>Focus Flow</h1>
            <p className={styles.subtitle}>
              Design your perfect study session. Set your pace, choose your rhythm, and let the flow begin.
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.group}>
              <label htmlFor="sessionName" className={styles.label}>
                <span className={styles.labelIcon}>📝</span>
                Session Name
              </label>
              <input
                type="text"
                id="sessionName"
                name="sessionName"
                value={formData.sessionName}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.input} ${touched.sessionName && !errors.sessionName.valid ? styles.inputError : ''}`}
                placeholder="e.g., Math Study Session"
              />
              {touched.sessionName && errors.sessionName.error && (
                <span className={styles.error}>{errors.sessionName.error}</span>
              )}
            </div>

            <div className={styles.group}>
              <label htmlFor="studyDuration" className={styles.label}>
                <span className={styles.labelIcon}>⏱️</span>
                Study Duration (minutes)
              </label>
              <input
                type="number"
                id="studyDuration"
                name="studyDuration"
                value={formData.studyDuration}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.input} ${touched.studyDuration && !errors.studyDuration.valid ? styles.inputError : ''}`}
                min="5"
                max="180"
              />
              {touched.studyDuration && errors.studyDuration.error && (
                <span className={styles.error}>{errors.studyDuration.error}</span>
              )}
            </div>

            <div className={styles.group}>
              <label htmlFor="breakDuration" className={styles.label}>
                <span className={styles.labelIcon}>☕</span>
                Break Duration (minutes)
              </label>
              <input
                type="number"
                id="breakDuration"
                name="breakDuration"
                value={formData.breakDuration}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.input} ${touched.breakDuration && !errors.breakDuration.valid ? styles.inputError : ''}`}
                min="2"
                max="60"
              />
              {touched.breakDuration && errors.breakDuration.error && (
                <span className={styles.error}>{errors.breakDuration.error}</span>
              )}
            </div>

            <div className={styles.group}>
              <label htmlFor="totalCycles" className={styles.label}>
                <span className={styles.labelIcon}>🔄</span>
                Number of Cycles
              </label>
              <input
                type="number"
                id="totalCycles"
                name="totalCycles"
                value={formData.totalCycles}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${styles.input} ${touched.totalCycles && !errors.totalCycles.valid ? styles.inputError : ''}`}
                min="1"
                max="20"
              />
              {touched.totalCycles && errors.totalCycles.error && (
                <span className={styles.error}>{errors.totalCycles.error}</span>
              )}
            </div>

            <button
              type="submit"
              className={`${styles.submit} ${!isFormValid ? styles.submitDisabled : ''}`}
              disabled={!isFormValid}
            >
              Start Session
            </button>
          </form>
        </div>

        <div className={styles.rightSection}>
          <div className={styles.preview}>
            <div className={styles.previewTitle}>Session Preview</div>
            <div className={styles.previewContent}>
              <div className={styles.previewItem}>
                <span className={styles.previewLabel}>Study Time</span>
                <span className={styles.previewValue}>
                  {formData.studyDuration || 0} min
                </span>
              </div>
              <div className={styles.previewItem}>
                <span className={styles.previewLabel}>Break Time</span>
                <span className={styles.previewValue}>
                  {formData.breakDuration || 0} min
                </span>
              </div>
              <div className={styles.previewItem}>
                <span className={styles.previewLabel}>Cycles</span>
                <span className={styles.previewValue}>
                  {formData.totalCycles || 0}
                </span>
              </div>
              <div className={styles.totalTime}>
                <span className={styles.totalTimeLabel}>Total Duration</span>
                <span className={styles.totalTimeValue}>
                  {totalTime} min
                </span>
              </div>
            </div>
          </div>
          
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.6', marginTop: 'auto' }}>
            <p style={{ marginBottom: '1rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.75rem' }}>
              💡 Tips
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              <li style={{ marginBottom: '0.75rem', paddingLeft: '1.5rem', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0 }}>→</span>
                Start with shorter sessions to build focus
              </li>
              <li style={{ marginBottom: '0.75rem', paddingLeft: '1.5rem', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0 }}>→</span>
                Take breaks to maintain productivity
              </li>
              <li style={{ paddingLeft: '1.5rem', position: 'relative' }}>
                <span style={{ position: 'absolute', left: 0 }}>→</span>
                Adjust cycles based on your energy level
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
