import { openDB } from 'idb';

export const dbp = openDB('synmind', 2, {
  upgrade(db, oldVersion) {
    if (oldVersion < 1) {
      db.createObjectStore('tabs', { keyPath: 'url' });
      db.createObjectStore('user_prefs', { keyPath: 'key' });
    }
    if (oldVersion < 2) {
      db.createObjectStore('contextGraph', { keyPath: 'id', autoIncrement: true });
      db.createObjectStore('learningProfile', { keyPath: 'userId' });
    }
  }
});

export async function saveTab(i: any) {
  return (await dbp).put('tabs', i);
}

export async function recentTabs(l = 10) {
  const db = await dbp;
  const a = await db.getAll('tabs');
  return a.sort((x, y) => y.ts - x.ts).slice(0, l);
}

export async function setPref(k: string, v: any) {
  return (await dbp).put('user_prefs', { key: k, value: v });
}

export async function getPref(k: string) {
  return (await dbp).get('user_prefs', k);
}

// AI Logic Start - Context Graph Functions
export async function saveContextConnection(fromUrl: string, toUrl: string, similarity: number) {
  const db = await dbp;
  return db.put('contextGraph', {
    fromUrl,
    toUrl,
    similarity,
    timestamp: Date.now()
  });
}

export async function getContextGraph(limit = 50) {
  const db = await dbp;
  const connections = await db.getAll('contextGraph');
  return connections
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}

export async function saveLearningProfile(userId: string, profile: any) {
  const db = await dbp;
  return db.put('learningProfile', { userId, ...profile, updatedAt: Date.now() });
}

export async function getLearningProfile(userId: string) {
  const db = await dbp;
  return db.get('learningProfile', userId);
}

export async function cleanupOldData() {
  const db = await dbp;
  const tabs = await db.getAll('tabs');
  const connections = await db.getAll('contextGraph');
  
  // Keep only last 50 tabs
  if (tabs.length > 50) {
    const toDelete = tabs.sort((a, b) => a.ts - b.ts).slice(0, tabs.length - 50);
    for (const tab of toDelete) {
      await db.delete('tabs', tab.url);
    }
  }
  
  // Keep only last 100 connections
  if (connections.length > 100) {
    const toDelete = connections.sort((a, b) => a.timestamp - b.timestamp).slice(0, connections.length - 100);
    for (const conn of toDelete) {
      await db.delete('contextGraph', conn.id);
    }
  }
}
// AI Logic End
