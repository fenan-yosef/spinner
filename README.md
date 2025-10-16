# Prize Wheel Demo

A modern, interactive prize wheel application built with Next.js and shadcn/ui. Features a colorful animated wheel with weighted random selection and a complete admin dashboard for prize management.

## Features

- **Interactive Prize Wheel**: Smooth CSS-based animations with 8+ colorful prize segments
- **Weighted Random Selection**: Configurable probability weights for each prize
- **Admin Dashboard**: Full CRUD operations for prize management
- **Demo Authentication**: Simple login system (username: `admin`, password: `1234`)
- **Dark Theme**: Modern, playful dark mode design
- **Responsive**: Works seamlessly on mobile and desktop
- **Accessible**: Keyboard navigation, ARIA labels, and screen reader support
- **Confetti Celebration**: Animated confetti on prize wins
- **Export/Import**: Save and restore prize configurations locally

## Demo Credentials

To access the admin dashboard at `/admin`:

- **Username**: `admin`
- **Password**: `1234`

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone or download this repository

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

\`\`\`
├── app/
│   ├── page.tsx                 # Main prize wheel page
│   ├── admin/
│   │   ├── page.tsx            # Admin login page
│   │   └── dashboard/
│   │       └── page.tsx        # Admin dashboard
│   ├── layout.tsx              # Root layout with Inter font
│   └── globals.css             # Global styles and design tokens
├── components/
│   ├── prize-wheel.tsx         # Animated wheel component
│   ├── prize-result-modal.tsx  # Win celebration modal
│   ├── prize-list.tsx          # Prize display with probabilities
│   ├── confetti.tsx            # Confetti animation
│   ├── admin-login-form.tsx    # Login form with demo credentials
│   ├── admin-guard.tsx         # Route protection component
│   ├── admin-sidebar.tsx       # Dashboard navigation
│   ├── prize-form-modal.tsx    # Add/edit prize modal
│   └── delete-confirmation-dialog.tsx
├── lib/
│   ├── types.ts                # TypeScript interfaces
│   ├── prize-data.ts           # Default prize configuration
│   ├── prize-store.ts          # Zustand state management
│   ├── auth-store.ts           # Authentication state
│   ├── weighted-random.ts      # Prize selection algorithm
│   └── __tests__/
│       └── weighted-random.test.ts
└── README.md
\`\`\`

## How It Works

### Weighted Random Algorithm

The prize selection uses a weighted random algorithm where each prize has a `probabilityWeight` value. Higher weights mean higher chances of winning.

**Algorithm:**
1. Calculate total weight: sum of all prize weights
2. Generate random number between 0 and total weight
3. Iterate through prizes, subtracting each weight from the random number
4. When the random number becomes ≤ 0, that prize is selected

**Example:**
\`\`\`typescript
Prize A: weight 10 (16.7% chance)
Prize B: weight 20 (33.3% chance)
Prize C: weight 30 (50.0% chance)
Total: 60
\`\`\`

### Wheel Animation

The wheel uses CSS transforms for GPU-accelerated animation:

1. Calculate segment angle: `360° / number of prizes`
2. Position each prize segment using `transform: rotate()`
3. When spinning, calculate target rotation:
   - Base rotation: 5 full spins (1800°)
   - Target angle: prize position + half segment
   - Final rotation: `1800° + (360° - targetAngle)`
4. Apply cubic-bezier easing for realistic deceleration

### State Management

- **Prize Store** (Zustand): Manages prize data in memory
  - Add, update, delete prizes
  - Export/import JSON for local persistence
  - Resets on page reload (demo behavior)

- **Auth Store** (Zustand + persist): Manages admin authentication
  - Persists login state to localStorage
  - Simple credential validation

## Accessibility Features

- **Keyboard Navigation**: All interactive elements are keyboard accessible
- **ARIA Labels**: Proper labeling for screen readers
- **Focus Management**: Modal focus trapping and restoration
- **Live Regions**: Prize results announced via `aria-live`
- **Semantic HTML**: Proper heading hierarchy and landmarks
- **Color Contrast**: WCAG AA compliant text contrast

### Keyboard Shortcuts

- `Tab` / `Shift+Tab`: Navigate between elements
- `Enter` / `Space`: Activate buttons
- `Escape`: Close modals and dialogs

## Testing

Run the test suite:

\`\`\`bash
npm test
\`\`\`

Run tests in watch mode:

\`\`\`bash
npm test:watch
\`\`\`

Generate coverage report:

\`\`\`bash
npm test:coverage
\`\`\`

### Test Coverage

The project includes unit tests for the weighted random algorithm:

- Prize selection from array
- Probability distribution over many iterations
- Edge cases (single prize, equal weights)
- Rotation angle calculations

## Admin Dashboard

Access at `/admin` with demo credentials.

### Features

- **Prize Table**: View all prizes with colors, names, descriptions, and weights
- **Add Prize**: Create new prizes with custom colors and weights
- **Edit Prize**: Modify existing prize details
- **Delete Prize**: Remove prizes with confirmation dialog
- **Export**: Download prizes as JSON file
- **Import**: Upload JSON file to restore prizes

### Demo State Warning

All changes are stored in memory only. The app displays a warning banner explaining that changes will reset on page reload. Use Export/Import to persist configurations locally.

## Performance Considerations

- **GPU Acceleration**: Wheel animation uses CSS `transform` for 60fps performance
- **No Layout Thrashing**: Animations avoid properties that trigger reflow
- **Optimized Rendering**: React components use proper memoization
- **Lazy Loading**: Modals and dialogs render only when needed

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Technical Stack

- **Framework**: Next.js 15 (App Router)
- **UI Library**: shadcn/ui + Radix UI
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Typography**: Inter font family
- **Icons**: Lucide React
- **Testing**: Jest + @jest/globals
- **TypeScript**: Full type safety

## Development Notes

### Adding New Prizes

Prizes are defined in `lib/prize-data.ts`. Each prize requires:

\`\`\`typescript
{
  id: string           // Unique identifier
  name: string         // Display name (can include emoji)
  description: string  // Short description
  probabilityWeight: number  // Higher = more likely (1-100)
  color: string        // Hex color for wheel segment
}
\`\`\`

### Customizing Colors

The app uses a dark theme with design tokens in `globals.css`. Key colors:

- Background: `oklch(0.145 0 0)` - Dark gray
- Foreground: `oklch(0.985 0 0)` - Near white
- Primary: `oklch(0.985 0 0)` - White (for buttons)
- Border: `oklch(0.269 0 0)` - Medium gray

### Modifying Animation

Adjust spin duration and easing in `components/prize-wheel.tsx`:

\`\`\`tsx
style={{
  transform: `rotate(${rotation}deg)`,
  transitionDuration: '4000ms',  // Spin duration
  transitionTimingFunction: 'cubic-bezier(0.17, 0.67, 0.12, 0.99)'
}}
\`\`\`

## Known Limitations

- **No Persistence**: Data resets on reload (by design for demo)
- **Client-Side Only**: No server-side validation or API
- **Simple Auth**: Demo credentials only, not production-ready
- **No User Accounts**: Single admin user only

## Future Enhancements

Potential improvements for production use:

- Database integration (Supabase, Neon)
- Real authentication (NextAuth.js)
- User accounts and spin history
- Prize inventory management
- Analytics and reporting
- Email notifications for winners
- Social sharing features
- Multi-language support

## License

MIT License - feel free to use this code for your own projects.

## Support

For issues or questions, please open an issue on the repository.

---

Built with ❤️ using Next.js and shadcn/ui
