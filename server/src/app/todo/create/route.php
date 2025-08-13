<?php

use Lib\Prisma\Classes\Prisma;
use Lib\Validator;
use Lib\Headers\Boom;
use Lib\Request;

$prisma = Prisma::getInstance();

/** Schema: type-aware validate + normalize */
$schema = [
  'title' => [
    'type' => 'string',
    'required' => true,
    'validate' => function($v, &$out) {
      $s = Validator::string($v, false); // trim, no HTML escaping for DB
        if ($s === '') return false;
        $out = $s;
        return true;
    },
  ],
  'completed' => [
    'type' => 'boolean',
    'required' => false,
    'validate' => function($v, &$out) {
      $b = Validator::boolean($v);
        if ($b === null) return false;
        $out = (bool)$b;
        return true;
    },
  ]
];

$data = [];
foreach ($schema as $field => $rule) {
    $isRequired = $rule['required'] ?? false;

    $has = is_object(Request::$params) && property_exists(Request::$params, $field);
    if (!$has) {
        if ($isRequired) {
            Boom::badRequest("Missing {$field}")->toResponse();
            return;
        }
        continue;
    }

    $raw = Request::$params->$field;
    $out = null;
    if (!($rule['validate'])($raw, $out)) {
        $type = $rule['type'] ?? 'unknown';
        Boom::badRequest("Invalid {$field}", ["Expected type '{$type}'"])->toResponse();
        return;
    }
    $data[$field] = $out;
}

$newTodo = $prisma->todo->create(['data' => $data]);

if (!$newTodo) {
    Boom::internal()->toResponse();
    return;
}

echo json_encode($newTodo);