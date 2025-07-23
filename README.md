# Getting Started

> **Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

## Deploy on docker

First get into deployment folder then run the following command

```bash
 ansible-playbook playbook.yml --limit=local
##  --start-at-task: "task name"
```


## Deploy only in testing 
```bash
 ansible-playbook staging.yml
```

