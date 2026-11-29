import { ProjectTree } from '../models/project-tree.js';
import { eventBus } from './event-bus.js';

const STORAGE_KEY = "projectTree";
const SCHEMA_VERSION = 1;

export class LocalStorageService {

	write(projectTree) {
		if (projectTree == null) return false;
		
		try {
			const payload = {
				schemaVersion: SCHEMA_VERSION,
				data: projectTree,
			};
			localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
			console.info("LocalStorageService: write successful");
			eventBus.publish('message', 'Wrote project tree to local storage.');
			return true;
		} catch {
			console.error("LocalStorageService: write failed");
			eventBus.publish('message', 'Failed to write project tree to local storage.');
			return false;
		}
	}

	
	read() {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw == null) {
				console.error("LocalStorageService: no data found");
				return null;
			}

			const { schemaVersion, data } = JSON.parse(raw);
			if (schemaVersion !== SCHEMA_VERSION) {
				console.error("LocalStorageService: schema version mismatch");
				eventBus.publish('message', 'Schema version mismatch in local storage.');
				return null;
			}
			this._projectTree = ProjectTree.fromObject(data);
			console.info("LocalStorageService: read successful");
			eventBus.publish('message', 'Read project tree from local storage.');
			return this._projectTree;
		} catch {
			console.error("LocalStorageService: read failed");
			eventBus.publish('message', 'Failed to read project tree from local storage.');
			return null;
		}
	}

	clear() {
		try {
			localStorage.removeItem(STORAGE_KEY);
			return true;
		} catch (error) {
			console.error("LocalStorageService: clear failed", error);
			return false;
		}
	}
}

export const localStorageService = new LocalStorageService();