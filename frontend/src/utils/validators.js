export const validators = {
  required: (value) => (!value?.toString().trim() ? 'This field is required' : null),

  email: (value) => {
    if (!value?.trim()) return 'Email is required';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value) ? null : 'Enter a valid email address';
  },

  minLength: (min) => (value) =>
    value?.length < min ? `Must be at least ${min} characters` : null,

  maxLength: (max) => (value) =>
    value?.length > max ? `Must be no more than ${max} characters` : null,

  username: (value) => {
    if (!value?.trim()) return 'Username is required';
    if (value.length < 3) return 'Username must be at least 3 characters';
    if (value.length > 50) return 'Username must be 50 characters or less';
    return null;
  },

  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return null;
  },

  sender: (value) => {
    if (!value?.trim()) return 'Sender email is required';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value) ? null : 'Enter a valid sender email address';
  },
};

export function validate(rules, values) {
  const errors = {};
  for (const [field, ruleFns] of Object.entries(rules)) {
    for (const rule of [].concat(ruleFns)) {
      const error = rule(values[field]);
      if (error) {
        errors[field] = error;
        break;
      }
    }
  }
  return errors;
}
