## Reference
- <!--- link(s) to the stories or tickets -->

## Changes
- <!--- description of the changes -->

## Checklist
<!--- Go over all the following points, and put an `x` in all the boxes that apply. -->
<!--- If you're unsure about any of these, don't hesitate to ask. We're here to help! -->
- [ ] My code follows the code style of this project and passes the linting test
- [ ] I have covered my changes with unit tests and all of them are passing
- [ ] I have manually tested that my changes work
- [ ] I have created or updated the jsdoc documentation
- [ ] I have updated and regenerated the documentation if necessary
- [ ] I have updated CHANGELOG.md with all my changes
- [ ] I have bumped the service version in `package.json` following the [SemVer](https://semver.org/) specification
- [ ] I have updated the swagger docs in docs/swagger to reflect the latest changes (don't forget to update the version to reflect the version the `package.json`)
- [ ] If I've added new environment variables in `docker-compose.yml`, I've made sure that services which depend on this one have also had their `docker-compose.yml` updated with these new environment variables
- [ ] If I've added a new endpoint, I've considered whether it needs to be protected or not
- [ ] I am not breaking backwards compatibility, because:
  - <!--- Please think and explain the reason(s) why backwards compatibility is not compromised -->
