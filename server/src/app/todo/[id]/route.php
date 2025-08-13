<?php

use Lib\Prisma\Classes\Prisma;
use Lib\Validator;
use Lib\Headers\Boom;
use Lib\Request;

$prisma = Prisma::getInstance();
$id = Request::$dynamicParams->id ?? null;

if (Validator::cuid($id) === null) { Boom::badRequest("Invalid id")->toResponse(); return; }

$todo = $prisma->todo->findUnique([
    'where' => [
        'id' => $id
    ]
]);

if (!$todo) {
    Boom::notFound()->toResponse();
}
echo json_encode($todo);