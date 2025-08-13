<?php

use Lib\Prisma\Classes\Prisma;
use Lib\Validator;
use Lib\Headers\Boom;
use Lib\Request;

$prisma = Prisma::getInstance();
$id = Request::$dynamicParams->id ?? null;

if (Validator::cuid($id) === null) { Boom::badRequest("Invalid id")->toResponse(); return; }

/** Partial update: nothing is required, but at least one field must be present */
$schema = [
  'title' => [
    'type' => 'string',
    'required' => false,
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
$any = false;

foreach ($schema as $field => $rule) {
    $has = is_object(Request::$params) && property_exists(Request::$params, $field);
    if (!$has) continue;

    $raw = Request::$params->$field;
    $out = null;
    if (!($rule['validate'])($raw, $out)) {
        $type = $rule['type'] ?? 'unknown';
        Boom::badRequest("Invalid {$field}", ["Expected type '{$type}'"])->toResponse();
        return;
    }
    $data[$field] = $out;
    $any = true;
}

if (!$any) {
    Boom::badRequest("No fields to update")->toResponse();
    return;
}

$updatedTodo = $prisma->todo->update([
  'where' => ['id' => $id],
  'data'  => $data,
]);

if (!$updatedTodo) {
  Boom::notFound()->toResponse();
  return;
}

echo json_encode($updatedTodo);