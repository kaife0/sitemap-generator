import { render, screen } from '@testing-library/react';
import Home from '../pages/index';

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

describe('Home Page', () => {
  it('renders the main heading', () => {
    render(<Home />);
    expect(screen.getByText('Generate XML Sitemaps in Seconds')).toBeInTheDocument();
  });

  it('renders the URL input field', () => {
    render(<Home />);
    expect(screen.getByPlaceholderText('Enter your website URL')).toBeInTheDocument();
  });

  it('renders the generate button', () => {
    render(<Home />);
    expect(screen.getByText('Generate')).toBeInTheDocument();
  });

  it('renders the features section', () => {
    render(<Home />);
    expect(screen.getByText('How It Works')).toBeInTheDocument();
  });

  it('renders the testimonials section', () => {
    render(<Home />);
    expect(screen.getByText('Loved by developers everywhere')).toBeInTheDocument();
  });
});
