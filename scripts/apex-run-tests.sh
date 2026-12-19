#!/bin/bash

set -e

sf project deploy start --dry-run --test-level RunLocalTests --coverage --wait 10
