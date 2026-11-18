//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Every room file in this folder, found by name. A room is added by adding its file.

import { listOrder, type RoomFile } from '../core/builder.ts';

const modules = import.meta.glob<{ default: RoomFile }>('./*.ts', { eager: true });

export const ROOMS: RoomFile[] = Object.entries(modules)
  .filter(([path]) => !path.endsWith('/index.ts'))
  .map(([, m]) => m.default)
  .sort(listOrder);

export function roomById(id: string): RoomFile | undefined {
  return ROOMS.find((r) => r.id === id);
}
