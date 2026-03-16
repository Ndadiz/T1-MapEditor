import type { TypographyVariantsOptions } from '@mui/material/styles/createTypography';

const headerFont = '"ALSHauss-Medium", Arial, sans-serif';
const baseFont = '"ALSHauss-Regular", Arial, sans-serif';

const headers = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;
type HeaderVariants = typeof headers[number];

const headerTypographyStyles = {
  fontFamily: headerFont,
};

export const typography: TypographyVariantsOptions = {
  fontFamily: baseFont,
  body1: {
    fontFamily: baseFont,
  },
  button: {
    fontFamily: baseFont,
    textTransform: 'none',
  },
};

// теперь добавляем заголовки
headers.forEach((tag) => {
  typography[tag] = headerTypographyStyles as TypographyVariantsOptions[HeaderVariants];
});
