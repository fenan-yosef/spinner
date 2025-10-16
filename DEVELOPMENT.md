# Development Guide

## Architecture Overview

### State Management

The app uses Zustand for state management with two main stores:

#### Prize Store (`lib/prize-store.ts`)

Manages all prize-related data and operations:

\`\`\`typescript
interface PrizeStore {
  prizes: Prize[]
  setPrizes: (prizes: Prize[]) => void
  addPrize: (prize: Prize) => void
  updatePrize: (id: string, prize: Partial<Prize>) => void
  deletePrize: (id: string) => void
  exportPrizes: () => string
  importPrizes: (json: string) => void
}
\`\`\`

**Usage:**
\`\`\`typescript
const prizes = usePrizeStore((state) => state.prizes)
const addPrize = usePrizeStore((state) => state.addPrize)
\`\`\`

#### Auth Store (`lib/auth-store.ts`)

Manages authentication state with localStorage persistence:

\`\`\`typescript
interface AuthStore {
  isAuthenticated: boolean
  login: (username: string, password: string) => boolean
  logout: () => void
}
\`\`\`

### Weighted Random Algorithm

Located in `lib/weighted-random.ts`, this module provides two key functions:

#### `selectWeightedPrize(prizes: Prize[]): Prize`

Selects a prize based on probability weights using the following algorithm:

1. Calculate total weight: `Σ(prize.probabilityWeight)`
2. Generate random value: `random ∈ [0, totalWeight)`
3. Iterate through prizes, subtracting weights
4. Return prize when `random ≤ 0`

**Time Complexity**: O(n) where n = number of prizes
**Space Complexity**: O(1)

**Example:**
\`\`\`typescript
const prizes = [
  { id: '1', probabilityWeight: 10, ... },  // 25% chance
  { id: '2', probabilityWeight: 30, ... },  // 75% chance
]
const winner = selectWeightedPrize(prizes)
\`\`\`

#### `calculateRotation(prizeIndex: number, totalPrizes: number, extraRotations: number): number`

Calculates the rotation angle for the wheel to land on a specific prize:

**Formula:**
\`\`\`
segmentAngle = 360° / totalPrizes
targetAngle = prizeIndex × segmentAngle + (segmentAngle / 2)
rotation = (extraRotations × 360°) + (360° - targetAngle)
\`\`\`

**Parameters:**
- `prizeIndex`: Index of winning prize (0-based)
- `totalPrizes`: Total number of prizes on wheel
- `extraRotations`: Number of full spins before landing (default: 5)

**Returns:** Total rotation in degrees

### Component Architecture

#### Prize Wheel (`components/prize-wheel.tsx`)

The wheel is built using pure CSS and DOM elements (no canvas):

**Structure:**
\`\`\`
<div> (container)
  └─ <div> (pointer - triangle at top)
  └─ <div> (wheel container)
      └─ <div> (rotating wheel)
          ├─ Prize segments (positioned with transform)
          └─ Center circle
\`\`\`

**Segment Positioning:**
Each segment uses CSS transforms to create the circular layout:

\`\`\`typescript
const angle = index * segmentAngle
style={{
  transform: `rotate(${angle}deg)`,
  clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
}}
\`\`\`

**Animation:**
The wheel rotation uses CSS transitions for smooth animation:

\`\`\`typescript
style={{
  transform: `rotate(${rotation}deg)`,
  transitionDuration: '4000ms',
  transitionTimingFunction: 'cubic-bezier(0.17, 0.67, 0.12, 0.99)',
}}
\`\`\`

The cubic-bezier easing creates a realistic deceleration effect.

#### Confetti (`components/confetti.tsx`)

Generates 50 particles with randomized properties:

\`\`\`typescript
{
  id: number,
  x: number,        // Horizontal position (0-100%)
  delay: number,    // Animation delay (0-0.5s)
  color: string,    // Random from prize colors
}
\`\`\`

Uses CSS keyframe animation for falling effect:

\`\`\`css
@keyframes fall {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}
\`\`\`

### Route Protection

Admin routes use the `AdminGuard` component:

\`\`\`typescript
export function AdminGuard({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/admin')
    }
  }, [isAuthenticated, router])

  return isAuthenticated ? children : null
}
\`\`\`

**Usage:**
\`\`\`tsx
<AdminGuard>
  <AdminDashboard />
</AdminGuard>
\`\`\`

## Testing Strategy

### Unit Tests

Located in `lib/__tests__/weighted-random.test.ts`

**Test Categories:**

1. **Functional Tests**: Verify correct prize selection
2. **Statistical Tests**: Validate probability distribution over 10,000 iterations
3. **Edge Cases**: Single prize, equal weights, boundary conditions
4. **Rotation Tests**: Verify angle calculations

**Running Tests:**
\`\`\`bash
npm test                 # Run once
npm test:watch          # Watch mode
npm test:coverage       # With coverage report
\`\`\`

### Manual Testing Checklist

#### Prize Wheel Page
- [ ] Wheel renders with all prizes
- [ ] Spin button is clickable and shows loading state
- [ ] Wheel spins smoothly for 4 seconds
- [ ] Lands on correct prize
- [ ] Modal shows winning prize details
- [ ] Confetti animation plays
- [ ] Prize list shows correct probabilities
- [ ] Responsive on mobile devices

#### Admin Dashboard
- [ ] Login form accepts demo credentials
- [ ] Invalid credentials show error
- [ ] Dashboard shows all prizes in table
- [ ] Add prize modal opens and saves
- [ ] Edit prize modal pre-fills data
- [ ] Delete confirmation dialog works
- [ ] Export downloads JSON file
- [ ] Import loads JSON file
- [ ] Logout returns to login page

#### Accessibility
- [ ] Tab navigation works throughout
- [ ] Screen reader announces prize wins
- [ ] Focus visible on all interactive elements
- [ ] Escape closes modals
- [ ] Color contrast meets WCAG AA

## Performance Optimization

### Animation Performance

**GPU Acceleration:**
The wheel uses `transform` instead of `top/left` for 60fps animation:

\`\`\`css
/* Good - GPU accelerated */
transform: rotate(360deg);

/* Bad - triggers layout */
top: 100px;
left: 100px;
\`\`\`

**Will-change Hint:**
Consider adding for smoother animation:

\`\`\`css
.wheel {
  will-change: transform;
}
\`\`\`

### State Updates

**Avoid Unnecessary Re-renders:**
\`\`\`typescript
// Good - selector only subscribes to needed state
const prizes = usePrizeStore((state) => state.prizes)

// Bad - subscribes to entire store
const store = usePrizeStore()
\`\`\`

### Bundle Size

Current bundle includes:
- Next.js: ~90KB
- React: ~40KB
- Zustand: ~3KB
- shadcn/ui components: ~20KB (tree-shaken)
- Total: ~150KB gzipped

## Debugging

### Common Issues

**Issue: Wheel doesn't spin**
- Check if `isSpinning` state is properly managed
- Verify `rotation` state updates
- Inspect CSS transition properties

**Issue: Wrong prize selected**
- Add console.log in `selectWeightedPrize`
- Verify prize array order matches wheel segments
- Check `prizeIndex` calculation

**Issue: Admin login fails**
- Verify credentials: `admin` / `1234`
- Check localStorage for persisted auth state
- Clear browser storage and retry

### Debug Logging

Add debug logs to track spin process:

\`\`\`typescript
const handleSpin = () => {
  console.log('[v0] Starting spin')
  const prize = selectWeightedPrize(prizes)
  console.log('[v0] Selected prize:', prize.name)
  const prizeIndex = prizes.findIndex((p) => p.id === prize.id)
  console.log('[v0] Prize index:', prizeIndex)
  const newRotation = calculateRotation(prizeIndex, prizes.length)
  console.log('[v0] New rotation:', newRotation)
}
\`\`\`

## Deployment

### Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

### Environment Variables

None required for this demo app.

### Vercel Deployment

1. Push code to GitHub
2. Import repository in Vercel
3. Deploy with default settings

No additional configuration needed.

## Code Style

### TypeScript

- Use explicit types for function parameters
- Avoid `any` type
- Use interfaces for object shapes
- Export types from `lib/types.ts`

### React

- Use functional components
- Prefer hooks over class components
- Extract reusable logic to custom hooks
- Keep components focused and small

### CSS

- Use Tailwind utility classes
- Avoid custom CSS when possible
- Use design tokens from `globals.css`
- Follow mobile-first responsive design

## Contributing

When adding new features:

1. Update TypeScript types in `lib/types.ts`
2. Add unit tests for new algorithms
3. Update README with new features
4. Test accessibility with keyboard and screen reader
5. Verify responsive design on mobile

---

Happy coding! 🎡
