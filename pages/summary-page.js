//
// View for overall project properties
//
import { ProjectState } from '../models/project.js';
import { Project } from '../models/project.js';
import { eventBus } from '../services/event-bus.js';


export class SummaryPage {
    constructor(containerId = 'summary-page') {
        this._projectTree = null;
        this._container = document.querySelector(`#${containerId}`);

        eventBus.subscribe('project-tree-changed', (projectTree, _publisher) => {
            this._projectTree = projectTree;
            this.render();
        });

        eventBus.subscribe('show-page', (pageId, _publisher) => {
            console.log(`Received show-page, id = ${pageId}`);
            console.log()
            if (this._container.id === pageId) {
                console.log('SummaryPage showing');
                this._container.classList.remove('hidden');
            }
            else {
                console.log('SummaryPage hiding');
                this._container.classList.add('hidden')
            }
        });
    }

    shouldShowStarred(project) {
        return project.starred;
    }

    noStarredProjects() {
        if (!this._projectTree) return true;
        if (!this._projectTree.rootProject) return true;
        const numStarredProjects = this._projectTree.rootProject.getAllSubprojects(p => this.shouldShowStarred(p)).length;
        return numStarredProjects === 0;
    }

    createStarredProjectsList() {
        console.log('>>>>> Creating starred projects list');
        const starredProjectList = document.createElement('div');

        const heading = document.createElement('h1');
        heading.textContent = 'Starred Projects';
        starredProjectList.appendChild(heading);

        const projectList = document.createElement('div');
        projectList.className = 'project-list';
        starredProjectList.appendChild(projectList);

        if (this.noStarredProjects()) {
            const noProjectsMessage = document.createElement('div');
            noProjectsMessage.textContent = 'No starred projects found.';
            projectList.appendChild(noProjectsMessage);
            return starredProjectList;
        }

        // this._projectTree.rootProject.logProjectHierarchy();

        const rootProject = this._projectTree.rootProject;
        const starredProjects = rootProject.getAllSubprojects(p => this.shouldShowStarred(p));
        console.log(`StarredProjectsView: Found ${starredProjects.length} starred projects`);

        const maxProjectsToShow = 3;
        const maxTasksToShow = 3;
        for (let j = 0; j < Math.min(maxProjectsToShow, starredProjects.length); j++) {
            const project = starredProjects[j];
            const projectItem = document.createElement('div');
            projectItem.className = 'project-item';
            projectItem.textContent = `${project.name}`;
            projectItem.addEventListener('click', () => {
                console.log(`Project clicked: ${project.name}`);
                this._projectTree.selectedProject = project;
                eventBus.publish('project-tree-changed', this._projectTree, this);
                eventBus.publish('show-page', 'home-page', this);
            });

            // Show up to maxTasksToShow uncompleted tasks for this project
            const numUncompletedTasks = project.getTaskCount(task => !task.completed);
            for (let i = 0; i < Math.min(maxTasksToShow, numUncompletedTasks); i++) {
                const task = project.getAllTasks(task => !task.completed)[i];
                
                const taskItem = document.createElement('div');
                taskItem.className = 'task-item';
                taskItem.textContent = task.name;
                projectItem.appendChild(taskItem);
            }
            if (numUncompletedTasks > maxTasksToShow) {
                const moreTasksItem = document.createElement('div');
                moreTasksItem.className = 'task-item additional-task-item';
                moreTasksItem.textContent = `...and ${numUncompletedTasks - maxTasksToShow} more tasks`;
                projectItem.appendChild(moreTasksItem);
            }
            projectList.appendChild(projectItem);
        }
        if (starredProjects.length > maxProjectsToShow) {
            const moreProjectsItem = document.createElement('div');
            moreProjectsItem.textContent = `...and ${starredProjects.length - maxProjectsToShow} more projects`;
            projectList.appendChild(moreProjectsItem);
        }
        return starredProjectList;
    }

    shouldShowActive(project) {
        if (project.state !== ProjectState.ACTIVE) return false;
        if (project.getTaskCount(task => !task.completed) === 0) return false;
        return true;
    }

    noActiveProjects() {
        if (!this._projectTree || !this._projectTree.rootProject) return true;
        const numActiveProjects = this._projectTree.rootProject.getAllSubprojects(p => p.state === ProjectState.ACTIVE).length;
        return numActiveProjects === 0;
    }

    createActiveProjectsList() {
        const activeProjectList = document.createElement('div');
        // this._container.appendChild(activeProjectList);

        const heading = document.createElement('h1');
        heading.textContent = 'Active Projects';
        activeProjectList.appendChild(heading);

        const projectList = document.createElement('div');
        projectList.className = 'project-list';
        activeProjectList.appendChild(projectList);

        // Show no active projects
        if (this.noActiveProjects()) {
            const noProjectsMessage = document.createElement('div');
            noProjectsMessage.textContent = 'No active projects.';
            projectList.appendChild(noProjectsMessage);
            return;
        }

        // Get all active subprojects of the root project
        const rootProject = this._projectTree.rootProject;
        const activeProjects = rootProject.getAllSubprojects(p => this.shouldShowActive(p));
        console.log(`ActiveProjectsView: Found ${activeProjects.length} active projects`);
        activeProjects.sort((a, b) => a.getTaskCount(task => !task.completed) - b.getTaskCount(task => !task.completed));
        
        const maxProjectsToShow = 3;
        const maxTasksToShow = 3;
        for (let j = 0; j < Math.min(maxProjectsToShow, activeProjects.length); j++) {
            const project = activeProjects[j];
            // Display the active project and the number of remaining tasks
            const projectItem = document.createElement('div');
            projectItem.className = 'project-item';
            projectItem.textContent = `${project.name}`;
            projectItem.addEventListener('click', () => {
                console.log(`Project clicked: ${project.name}`);
                this._projectTree.selectedProject = project;
                eventBus.publish('project-tree-changed', this._projectTree, this);
                eventBus.publish('show-page', 'home-page', this);
            });

            // Show up to maxTasksToShow uncompleted tasks for this project
            const numUncompletedTasks = project.getTaskCount(task => !task.completed);
            for (let i = 0; i < Math.min(maxTasksToShow, numUncompletedTasks); i++) {
                const task = project.getAllTasks(task => !task.completed)[i];
                
                const taskItem = document.createElement('div');
                taskItem.className = 'task-item';
                taskItem.textContent = task.name;
                projectItem.appendChild(taskItem);
            }
            if (numUncompletedTasks > maxTasksToShow) {
                const moreTasksItem = document.createElement('div');
                moreTasksItem.className = 'task-item additional-task-item';
                moreTasksItem.textContent = `...and ${numUncompletedTasks - maxTasksToShow} more tasks`;
                projectItem.appendChild(moreTasksItem);
            }
            projectList.appendChild(projectItem);
        }
        if (activeProjects.length > maxProjectsToShow) {
            const moreProjectsItem = document.createElement('div');
            moreProjectsItem.textContent = `...and ${activeProjects.length - maxProjectsToShow} more projects`;
            projectList.appendChild(moreProjectsItem);
        }
        return activeProjectList;
    }

    // Render the project properties view
    render() {
        const content = document.createElement('div');
        content.className = 'summary-content';
        console.log(`ActiveProjectsView: Rendering`);
        this._container.replaceChildren();

        const starredProjectList = this.createStarredProjectsList(); 
        content.appendChild(starredProjectList);

        const activeProjectList = this.createActiveProjectsList();
        content.appendChild(activeProjectList);

        this._container.appendChild(content);
    }
}