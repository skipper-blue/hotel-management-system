# Motel Cashier Dashboard Enhancements

The motel cashier dashboard has been enhanced to provide a visual room status grid and richer interactions:

## New UI Elements

- **Room Status Section** added above "Active Stays" with:
  - `#roomStats` showing counts: Available / Occupied / Cleaning
  - `#roomGrid` rendering each room as a colored cell:
    - Green (`.room-available`) for available
    - Red (`.room-occupied`) for occupied
    - Orange (`.room-cleaning`) for post-checkout cleaning state
  - Inline CSS rules added to `dashboard.html` to style the grid and cells.

- **Room Detail Modal** (`#roomModal`) created using existing `.modal` styles. Displays information when a cell is tapped.

## Interactivity

- Clicking a room cell triggers `onRoomClick`:
  - Available: shows room number and rate, with a "Check-In" button linking to the check-in page (room preselected).
  - Occupied: shows guest name, check-in date, total due, and "Check-Out" button linking to checkout page with `stayId` query.
  - Cleaning: informs the cashier the room is being cleaned.

- Dashboard now calls `loadRoomGrid()` within `loadDashboard()` to populate colors on each refresh.
- `refreshData()` and initial load update the grid.

## Check-in Page Adjustments

- The check-in form now reads `roomId` from the URL and preselects that room in the dropdown.
- This allows quick transition from the dashboard room grid to the check-in form.

## Miscellaneous

- Updated `index.html` earlier to handle role/shop selection correctly (already completed in previous step).
- The new room features reuse existing service methods (`MotelService.getRoomStats`, `store.getRooms`, etc.).

## Behaviour Notes

- After a check-out occurs, the room’s status is updated to `Cleaning` by `MotelService.checkOut`, causing the grid to show it orange on next load.
- When the cleaning is finished (not implemented here; can be done via admin or additional UI), setting the room to `Available` will turn it green again.
- Clicking occupied rooms correctly navigates to checkout for the associated stay.

This update makes the motel cashier workflow much faster and visually clear, with all files aligned and the new functionality thoroughly integrated into the existing architecture.

---

### Cross-module polish

Restaurant cashier pages were harmonized with the motel section: topbar brand text now reads simply "Cashier", and layout elements mirror the motel design. Sidebars and toggling logic have been initialized on all restaurant screens so the new toggle button appears consistently.

A universal **Toggle** button in the topbar lets motel and restaurant cashiers switch between their POS dashboards instantly. It respects user role and directs to the matching counterpart. Unnecessary text and styles were removed from both cashier areas to present a cleaner, more high-end interface across the board.

All cashier-related files are now streamlined and only contain necessary features, providing a seamless, premium experience for both motel and restaurant users.