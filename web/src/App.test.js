import { render, screen } from '@testing-library/react';
import App from './App';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createStore } from 'redux';
import rootReducer from './redux/reducers/root';

jest.mock('jspdf', () => {
  return function() {
    return {
      autoTable: jest.fn(),
      save: jest.fn(),
    };
  };
});

//  mock initial state
const initialState = {
    root: {
        tokenAccess: 'mockToken', 
    },
    user: {
      user: {
        role: 'admin', 
        firstname: 'John',
        name: 'Doe',
      },
    },
    center : {
      center: {},
    },
    study: {
      studies: [],
    },
    production: {
      productions: [],
    },
    sponsor : {
      sponsors: [],
    },
};

// mock Redux store with the initial state
const store = createStore(rootReducer, initialState);

test('renders App component', () => {
    // Wrap component in Provider
    render(
      <Provider store={store}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </Provider>
    );
    
    // Check App component has been rendered
    const appElement = screen.getByTestId('app');
    expect(appElement).toBeInTheDocument();
});