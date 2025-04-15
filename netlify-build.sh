#!/bin/bash
echo "Netlify Context: $CONTEXT"

if [ "$CONTEXT" = "production" ]; then
  npm run build:prod
elif [ "$CONTEXT" = "deploy-preview" ]; then
  npm run build:staging
else
  npm run build
fi
