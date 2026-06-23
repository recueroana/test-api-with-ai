declare module 'jest-allure2-reporter/api' {
  export const allure: {
    description: (text: string) => void;
    severity: (level: string) => void;
  };
}
