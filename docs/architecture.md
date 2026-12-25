# Target architecture

Status: **proposal**. Merging it means agreeing on the direction, not on every detail.

## Goal

One Wellspace installation hosts many projects. Someone with an account can create a
project, set up its place and questions, invite others, collect answers and export them,
without a developer, a code change or a deploy.

## What stands in the way today

| Today | Consequence |
|---|---|
| A study is a folder in `brands/`, built into the app | A new study needs a developer and a deploy |
| Each site has its own copy of the code and its own database settings | Every fix is rolled out once per study |
| Questions, stations, pins and the coordinate calibration belong to the whole database | Two studies cannot share an installation |
| Accounts are either admin or not, for everything | Nobody can be given access to only their own study |
| 3D models are committed to git | Users cannot add one, and the repository keeps growing |
| Large files such as `main.js` and `pins.js` (over 1,100 lines each) mix many jobs | Changes are risky and hard to test |

## Decisions

1. **"Project" becomes a record in the database.** Questions, questionnaires, stations, pins, calibration, translations and pages each belong to exactly one project. Every query is limited to a project, and tests prove that one project cannot read another's data.
2. **What is in `brands/<name>/config.js` becomes project settings.** The app loads them when it starts. A project is reached at `/p/<name>`, and can have its own domain.
3. **Access is per project:** owner, editor or viewer. A separate platform administrator manages the installation.
4. **Models and images are uploaded files** kept outside git, with a size limit. A project can hold several model versions, and each pin records the version it was placed on.
5. **PHP and MySQL stay.** They run on the current hosting and are covered by tests. The problem is structure, not language, and a rewrite would put working behaviour at risk.
6. **New shared frontend code is written in TypeScript.** Existing files move over when they are being split anyway.

## Code layout

```
apps/
  viewer/  admin/  issue/     one folder per feature inside src/, thin main.js
packages/                     code used by more than one app
  api-client/                 the only place that calls the API
  i18n/  ui/
services/api/
  public/index.php            single entry point: routing, login, error handling
  src/<Feature>/              e.g. Pins, Questionnaires, Stations, Projects
    …Controller.php           reads the request, checks access, returns the response
    …Service.php              the rules; knows nothing about HTTP
    …Repository.php           the only place with SQL
  migrations/
```

Dependencies go one way: controller → service → repository, and app → package. A feature
uses another feature's service, never its tables.

## Order of work

Each step leaves `main` working and is useful by itself.

1. **Trustworthy answers.** Save a submission in one transaction, and store the questions that were shown. *Done when* tests cover a rejected submission and randomly drawn questions.
2. **API structure.** Single entry point and the layout above, one feature at a time, starting with Pins. Existing URLs keep working. *Done when* no SQL is left outside repositories.
3. **Viewer and admin structure.** Split the largest files and move shared code into `packages/`. *Done when* `eslint-suppressions.json` has no `max-lines` entries.
4. **Projects.** Add the project record, limit all data to it, and add roles. *Done when* two projects run in one installation and the separation tests pass.
5. **Self-service.** Creating a project, uploading a model, setting it up and inviting people. *Done when* someone who has never seen the code can start a project unaided.

## The two running studies

feelvonRoll and wohlOpti stay on their current version with their own data until they
end. They receive only fixes, as described in [DEPLOY.md](../DEPLOY.md). Moving them into
the platform as projects is a separate, later step.

## Open questions

- **Who may create a project?** Open sign-up brings abuse handling, storage costs and legal duties. Invitation only is simpler to begin with.
- **Does a project need a 3D model?** Few people can make one. Also offering a plain map would open the platform to many more.
- **Who is responsible for the data** of other people's projects, and where may it be hosted?
