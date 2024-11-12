import React from 'react';
import { Button, Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language;

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <Box display="flex" justifyContent="center" gap={1}>
      <Button
        variant={currentLanguage === 'en' ? 'contained' : 'outlined'}
        color="primary"
        onClick={() => changeLanguage('en')}
      >
        English
      </Button>
      <Button
        variant={currentLanguage === 'fr' ? 'contained' : 'outlined'}
        color="primary"
        onClick={() => changeLanguage('fr')}
      >
        Français
      </Button>
    </Box>
  );
};

export default LanguageSwitcher;